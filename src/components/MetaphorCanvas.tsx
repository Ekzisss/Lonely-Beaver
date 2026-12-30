import { useEffect, useRef } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { sceneTransition } from '../sceneTransition'

interface MetaphorCanvasProps {
  accentHex: string
  variant: number
  detail: boolean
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
  uniform int uMenu;
  uniform int uGame;
  uniform float uWipe;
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

  float stains(vec2 p, float time, float textureNoise) {
    vec2 cell = floor(p);
    float clock = time + hash(cell);
    vec2 seed = cell + floor(clock) * vec2(17.0, 43.0);
    vec2 offset = vec2(hash(seed), hash(seed + 3.5)) - 0.5;
    float radius = 0.06 + 0.13 * hash(seed + 9.0);
    float d = length(fract(p) - 0.5 - offset * 0.44);
    d *= 0.4 + textureNoise * 1.25;
    return step(0.81, hash(seed + 1.2)) * (1.0 - smoothstep(radius, radius + 0.025, d));
  }

  float brushFlash(vec2 uv, float aspect, float frame, float paper) {
    vec2 cell = floor(uv * 4.0);
    vec2 seed = cell + frame * vec2(7.0, 29.0);
    if (hash(seed + 13.0) > 0.095) return 0.0;

    vec2 center = (cell + 0.19 + 0.62 * vec2(hash(seed + 1.0), hash(seed + 2.0))) * 0.25;
    vec2 q = (uv - center) * vec2(aspect, 1.0);
    q /= (0.009 + 0.021 * hash(seed + 5.0)) * min(aspect, 1.0);
    if (dot(q, q) > 2.25) return 0.0;

    float angle = hash(seed + 8.0) * 6.283;
    q = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * q;
    float shape = hash(seed + 6.0);
    q.y += (shape - 0.5) * 0.85 * q.x * q.x;
    q *= mix(vec2(1.6, 0.88), vec2(0.82, 2.7), shape);
    float bristles = noise(q * vec2(3.0, 28.0));
    float edge = (paper - 0.5) * 0.95 + (bristles - 0.5) * 0.32;
    float stroke = length(vec2(q.x * 0.52, q.y)) + 0.19 * q.x;
    float drops = min(length(q - vec2(0.61, 0.25)), length(q + vec2(0.68, 0.52)));
    float alpha = 0.45 + 0.28 * hash(seed + 12.0);
    return alpha * (1.0 - smoothstep(0.33, 0.43, min(stroke, drops + 0.27) + edge));
  }

  float lineFlash(vec2 uv, float frame, float paper) {
    vec2 seed = vec2(frame, 31.0);
    if (hash(seed) > 0.12) return 0.0;

    bool vertical = hash(seed + 1.0) < 0.5;
    vec2 pos = vertical ? uv.yx : uv;
    if (hash(seed + 2.0) < 0.5) pos.y = 1.0 - pos.y;
    float start = 0.025 + 0.15 * hash(seed + 3.0);
    float end = 0.025 + 0.15 * hash(seed + 4.0);
    float pixels = vertical ? uResolution.x : uResolution.y;
    float d = (pos.y - mix(start, end, pos.x)) * pixels + (paper - 0.5) * 0.8;
    float width = 0.4 + 0.75 * hash(seed + 5.0);
    float line = 1.0 - smoothstep(0.0, width + 0.6, abs(d));
    if (hash(seed + 6.0) < 0.3) {
      line += 0.4 * (1.0 - smoothstep(0.0, 1.0, abs(d - 5.0)));
    }
    return line * (0.24 + 0.34 * paper);
  }

  float stroke(float distanceToEdge, float width) {
    return 1.0 - smoothstep(width, width + 0.006, abs(distanceToEdge));
  }

  float eclipse(vec2 q, float paper, int variant) {
    float r = length(q);
    vec2 dir = q / max(r, 0.001);
    float t = uTime * 0.09;
    float wash = fbm(q * 4.5 + t);
    float rough = paper - 0.5;
    float edge = r - 0.305 + (wash - 0.5) * 0.052 + rough * 0.026;
    float paint = 0.0;

    if (variant == 1) {
      float sweep = dot(dir, vec2(-0.88, 0.47));
      float bristles = noise(dir * 3.0 + vec2(r * 265.0, t));
      float arc = edge + (bristles - 0.5) * 0.062;
      float pressure = 0.036 + 0.064 * sweep + 0.05 * rough;
      paint = stroke(arc, pressure) * (0.36 + 0.57 * bristles);
      paint += stroke(arc + 0.09, 0.012 - sweep * 0.021) * 0.48;
      paint += stroke(edge - 0.14, 0.005 + rough * 0.04) * 0.29;
    } else if (variant == 2) {
      float bloom = edge + (wash - 0.5) * 0.32;
      float pool = smoothstep(-0.035, -0.02, bloom) - smoothstep(0.08, 0.48, bloom);
      paint = pool * (0.28 + wash * 0.54 + rough * 0.32);
      paint += stroke(bloom + 0.033, 0.004) * 0.32;
      paint += stroke(edge, 0.012) * (0.72 - wash);
      paint += stroke(bloom - 0.16, 0.006) * 0.18;
    } else if (variant == 3) {
      vec2 brush = mat2(0.91, -0.42, 0.42, 0.91) * q;
      float drag = noise(brush * vec2(3.0, 360.0) + t);
      float band = brush.y + 0.085 * sin(brush.x * 4.0) + rough * 0.15 + drag * 0.11;
      float slash = stroke(band, 0.23) + stroke(band - 0.33, 0.034);
      paint = slash * smoothstep(-0.01, 0.0, edge) * (0.25 + 0.56 * drag);
      paint += stroke(edge + 0.018, 0.007 + rough * 0.022) * 0.62;
    } else if (variant == 4) {
      float angle = atan(dir.y, dir.x) + 0.06 * sin(t) + rough * 0.07;
      float rays = smoothstep(0.14, 0.23, sin(angle * 23.0 + r * 2.0));
      float cut = smoothstep(0.03, 0.04, edge) * (1.0 - smoothstep(0.0, 0.68, edge));
      paint = cut * (0.12 + rays * (0.29 + rough * 0.36));
      paint += stroke(edge, 0.017 + rough * 0.055) * 0.82;
      paint += stroke(edge + 0.048, 0.003) * 0.38;
    } else if (variant == 5) {
      float crescent = length(q + vec2(0.105, -0.044)) - 0.36;
      float spray = fbm(q * 19.0 + t) + rough * 0.42;
      float rim = crescent + (spray - 0.5) * 0.36;
      paint = (1.0 - smoothstep(0.0, 0.012, rim)) * smoothstep(-0.01, 0.0, edge);
      paint *= 0.94 - spray * 0.56;
      paint += stroke(edge, 0.007) * 0.46;
      paint += stains(q * 12.0, 0.0, paper) * smoothstep(0.0, 0.09, edge) * 0.78;
    } else if (variant == 6) {
      float y = q.y - 0.53 * q.x + (wash - 0.5) * 0.37;
      float fibers = noise(vec2(q.x * 4.0 + t, y * 172.0));
      float bleed = abs(y + 0.04) + rough * 0.15;
      float cloud = 1.0 - smoothstep(0.13, 0.44, bleed);
      paint = cloud * (0.25 + wash * 0.52 + rough * 0.24);
      paint += stroke(bleed - 0.26, 0.006) * 0.25;
      paint += stroke(y - 0.12 + rough * 0.08, 0.08) * fibers * 0.47;
      paint *= smoothstep(-0.02, 0.025, edge);
      paint += stroke(edge, 0.008) * (0.22 + cloud * 0.52);
    } else if (variant == 7) {
      float mist = fbm(q * vec2(3.0, 13.0) + t);
      float ridge = q.y + 0.12 + (mist - 0.5) * 0.24 + rough * 0.05;
      float hill = ridge + 0.17 * sin(q.x * 5.0 + t);
      paint = (0.22 + 0.48 * mist) * smoothstep(-0.015, 0.0, edge);
      paint *= 0.38 + 0.62 * smoothstep(-0.14, 0.19, ridge);
      paint += stroke(edge, 0.009) * 0.51;
      paint *= 0.48 + 0.52 * smoothstep(-0.01, 0.01, hill);
      paint += stroke(hill, 0.004) * 0.31;
      paint *= smoothstep(-0.24, -0.22, ridge - wash * 0.15);
    } else if (variant == 8) {
      vec2 axes = vec2(q.y + q.x * 0.55, q.y - q.x * 0.85);
      float dry = noise(vec2(axes.x * 280.0, q.x * 4.0 + t));
      float wet = noise(vec2(axes.y * 150.0, q.x * 5.0 - t));
      float first = axes.x + 0.06 + rough * 0.13 + dry * 0.13;
      float second = axes.y - 0.17 + rough * 0.08 + wet * 0.1;
      paint = stroke(first, 0.17) * (0.18 + dry * 0.55);
      paint += stroke(second, 0.095) * (0.34 + wet * 0.55);
      paint += stroke(second - 0.15, 0.014) * wet;
      paint *= smoothstep(-0.01, 0.01, edge);
      paint += stroke(edge + 0.02, 0.005) * 0.38;
    } else if (variant == 9) {
      float tide = edge + (wash - 0.5) * 0.22 + rough * 0.035;
      float pool = tide + 0.16 * q.x + 0.065 * sin(dir.y * 6.0 + t);
      paint = smoothstep(0.0, 0.012, tide) * (0.22 + 0.44 * wash);
      paint *= 1.0 - 0.46 * smoothstep(0.1, 0.12, pool);
      paint += stroke(pool - 0.1, 0.004) * 0.26;
      paint += stroke(tide - 0.012, 0.009) * 0.34;
      paint += stroke(pool - 0.24, 0.005) * 0.35;
      paint *= 1.0 - smoothstep(0.25, 0.29, pool);
    } else {
      float bend = q.y + 0.16 - 0.28 * sin(q.x * 4.2 + 0.5 + t);
      float flow = bend + 0.12 * (wash - 0.5);
      float strands = noise(vec2(q.x * 2.0, flow * 310.0));
      float ribbon = flow + rough * 0.08 + strands * 0.055;
      paint = stroke(ribbon, 0.14) * (0.26 + strands * 0.65);
      paint += stroke(ribbon + 0.22, 0.023) * strands;
      paint += (1.0 - smoothstep(0.05, 0.4, abs(flow))) * wash * 0.46;
      paint *= smoothstep(-0.04, 0.01, edge);
      paint += stroke(edge, 0.01 + rough * 0.033) * (0.65 - q.y);
    }

    return paint + 0.05 + wash * 0.15 + rough * 0.09;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float frame = floor(uTime * 12.0);
    float grain = hash(gl_FragCoord.xy + frame) - 0.5;
    float paper = fbm(p * 46.0) + grain * 0.15;
    vec3 ink = vec3(0.047, 0.041, 0.038);
    vec2 center = vec2(0.19 * aspect, 0.13) + (uMouse - 0.5) * 0.025;
    float edge = uWipe - 0.45 * (1.0 - uv.y);
    float intensity = eclipse(p - center, paper, uv.x < edge ? uGame : uMenu);
    vec3 tint = mix(uAccent, vec3(1.0, 0.92, 0.78), smoothstep(0.68, 1.26, intensity));
    vec3 col = mix(ink, tint * intensity, smoothstep(0.0, 0.32, intensity));
    col *= mix(0.38, 1.0, smoothstep(0.36, 0.6, uv.x));

    float dark = stains(p * 4.5, frame / 8.0, paper);
    col = mix(col, ink, dark * 0.42);
    col += grain * 0.052;

    // Vignette
    float vig = 1.0 - smoothstep(0.38, 1.38, length(p * vec2(0.76, 1.0)));
    col *= mix(0.55, 1.0, vig);

    vec2 border = min(uv, 1.0 - uv);
    float margin = min(border.x, border.y);
    if (uTime > 0.0 && margin < 0.23) {
      float flash = max(brushFlash(uv, aspect, frame, paper), lineFlash(uv, frame, paper));
      col = mix(col, vec3(1.0, 0.99, 0.96), flash * (1.0 - smoothstep(0.17, 0.23, margin)));
    }

    gl_FragColor = vec4(min(col, vec3(1.0)) * 0.85, 1.0);
  }
`

export function MetaphorCanvas({ accentHex, variant, detail }: MetaphorCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const menu = useRef({ value: 6 })
  const game = useRef({ value: 7 })
  const reduced = useReducedMotion()
  const wipe = useMotionValue(detail ? 1.45 : 0)
  const targetAccentRef = useRef(new THREE.Color(accentHex).convertLinearToSRGB())

  useEffect(() => {
    const active = detail ? game : menu
    active.current.value = variant
    targetAccentRef.current.set(accentHex).convertLinearToSRGB()
  }, [accentHex, variant, detail])

  useEffect(() => {
    const target = detail ? 1.45 : 0
    if (reduced) {
      wipe.set(target)
      return
    }
    const transition = animate(wipe, target, sceneTransition)
    return () => transition.stop()
  }, [detail, reduced, wipe])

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25))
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
      uMenu: menu.current,
      uGame: game.current,
      uWipe: { value: wipe.get() },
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
    let previous = start
    let slowFrames = 0

    const render = (now: number) => {
      const elapsed = now - previous
      previous = now
      slowFrames = elapsed > 35 && !document.hidden ? slowFrames + 1 : 0
      if (slowFrames >= 6 && renderer.getPixelRatio() > 0.35) {
        renderer.setPixelRatio(Math.max(0.35, renderer.getPixelRatio() * Math.sqrt(24 / elapsed)))
        slowFrames = 0
      }


      uniforms.uWipe.value = wipe.get()
      uniforms.uTime.value = reducedMotion ? 0 : (now - start) * 0.001
      uniforms.uMouse.value.lerp(targetMouse, 0.05)
      currentAccent.lerp(targetAccentRef.current, reducedMotion ? 1.0 : 0.14)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(render)
    }

    render(start)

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
  }, [wipe])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
