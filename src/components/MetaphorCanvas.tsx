import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface MetaphorCanvasProps {
  accentHex: string
}

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const fragmentShader = `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec3 uAccent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    float t = uTime * 0.085;

    // Dark gritty mixed-media crimson & ink watercolor wash (Metaphor backdrop)
    vec2 warp = vec2(
      fbm(p * 2.7 + vec2(t, -t * 0.45)),
      fbm(p * 2.7 + vec2(-t * 0.55, t * 0.75) + 3.1)
    );
    float bgPaint = fbm(p * 3.3 + warp * 1.15);
    float leftWash = (1.0 - smoothstep(-0.62, 0.65, p.x)) * smoothstep(0.18, 0.86, bgPaint);

    vec3 ink = vec3(0.031, 0.027, 0.024);
    vec3 crimsonWash = vec3(0.56, 0.11, 0.10);
    vec3 parchment = vec3(0.988, 0.910, 0.784);

    vec3 col = ink;
    col = mix(col, crimsonWash, leftWash * 0.68);
    col = mix(col, uAccent * 0.38, smoothstep(0.45, 0.92, bgPaint) * leftWash * 0.45);

    // Subtle warm aura behind right-side emblem
    vec2 emblemPos = vec2(0.16 * aspect, 0.03) + (uMouse - 0.5) * 0.07;
    float aura = exp(-length(p - emblemPos) * 2.25);
    col += mix(uAccent, parchment, 0.5) * aura * 0.28;

    // Fine drifting golden/parchment paint flecks
    float f1 = smoothstep(0.987, 0.997, noise(p * 20.0 + vec2(-uTime * 0.28, -uTime * 0.45)));
    float f2 = smoothstep(0.990, 0.998, noise(p * 32.0 + vec2(-uTime * 0.18, -uTime * 0.34) + 7.4));
    col += mix(parchment, uAccent, 0.4) * (f1 * 0.8 + f2 * 0.6);

    // Paper grain
    float grain = (hash(uv * uResolution.xy + fract(uTime) * 12.0) - 0.5) * 0.03;
    col += grain;

    // Vignette
    float vig = 1.0 - smoothstep(0.38, 1.38, length(p * vec2(0.76, 1.0)));
    col *= mix(0.55, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function MetaphorCanvas({ accentHex }: MetaphorCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const targetAccentRef = useRef(new THREE.Color(accentHex))

  useEffect(() => {
    targetAccentRef.current.set(accentHex)
  }, [accentHex])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const currentAccent = targetAccentRef.current.clone()
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAccent: { value: currentAccent },
    }

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    scene.add(quad)

    const targetMouse = new THREE.Vector2(0.5, 0.5)
    const onMove = (e: PointerEvent) => {
      targetMouse.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1 - e.clientY / Math.max(window.innerHeight, 1)
      )
    }

    const onResize = () => {
      if (!container) return
      renderer.setSize(container.clientWidth, container.clientHeight)
      uniforms.uResolution.value.set(container.clientWidth, container.clientHeight)
      renderer.render(scene, camera)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)

    const start = performance.now()
    let rafId = 0

    const render = () => {
      uniforms.uTime.value = reducedMotion ? 2.4 : (performance.now() - start) * 0.001
      uniforms.uMouse.value.lerp(targetMouse, 0.05)
      currentAccent.lerp(targetAccentRef.current, reducedMotion ? 1.0 : 0.14)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      quad.geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
