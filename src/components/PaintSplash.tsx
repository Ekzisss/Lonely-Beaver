import { useEffect, useRef } from 'react'

interface PaintSplashProps {
  accent: string
  secondaryAccent: string
  darkAccent: string
  activeKey: string
}

const BRUSH_SRCS = [
  '/assets/brush-1.png',
  '/assets/brush-2.png',
  '/assets/brush-3.png',
  '/assets/brush-4.png',
]

interface BlotchStamp {
  x: number
  y: number
  w: number
  h: number
  angle: number
  kind: 'round' | 'stroke'
  spriteIdx: number
  flipX: boolean
  flipY: boolean
  age: number
  life: number
  fadeInFrac: number
  fadeOutFrac: number
  darkWeight: number
  vx: number
  vy: number
}

// Generate diverse, organic round watercolor/dry-brush dab sprites (100% anti-aliased, non-rectangular)
function createRoundWatercolorDab(seed: number): HTMLCanvasElement {
  const size = 240
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  let s = seed * 9301 + 49297
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }

  const cx = size / 2
  const cy = size / 2

  // 1. Soft irregular round watercolor core built from 5–7 overlapping organic round puddles
  const mainLobes = 5 + Math.floor(rand() * 3)
  for (let l = 0; l < mainLobes; l++) {
    const ox = cx + (rand() - 0.5) * 34
    const oy = cy + (rand() - 0.5) * 34
    const rx = 44 + rand() * 34
    const ry = 42 + rand() * 32
    const rot = rand() * Math.PI

    ctx.save()
    ctx.translate(ox, oy)
    ctx.rotate(rot)
    const g = ctx.createRadialGradient(0, 0, rx * 0.25, 0, 0, Math.max(rx, ry))
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.76, 'rgba(255,255,255,0.96)')
    g.addColorStop(0.92, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 2. Painterly dry-brush bristle dabs & organic feathering around the round perimeter
  const dabs = 42
  for (let i = 0; i < dabs; i++) {
    const angle = (i / dabs) * Math.PI * 2 + (rand() - 0.5) * 0.22
    const dist = 50 + rand() * 32
    const px = cx + Math.cos(angle) * dist
    const py = cy + Math.sin(angle) * dist
    const rw = 8 + rand() * 18
    const rh = 4 + rand() * 11

    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(angle + (rand() - 0.5) * 0.9)
    ctx.fillStyle = `rgba(255,255,255,${0.45 + rand() * 0.5})`
    ctx.beginPath()
    ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 3. Small crisp round paint droplets near the outer rim
  const droplets = 12
  for (let i = 0; i < droplets; i++) {
    const angle = rand() * Math.PI * 2
    const dist = 78 + rand() * 30
    const px = cx + Math.cos(angle) * dist
    const py = cy + Math.sin(angle) * dist
    const r = 2.2 + rand() * 5.2

    ctx.fillStyle = `rgba(255,255,255,${0.65 + rand() * 0.35})`
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }

  return c
}

function createStamp(
  W: number,
  H: number,
  persistent: boolean,
  roundCount: number,
  initial = false
): BlotchStamp {
  const zone = Math.random()
  // ~80% round organic watercolor blotches, ~20% short dry-brush streaks for variety
  const kind: 'round' | 'stroke' = Math.random() < 0.8 ? 'round' : 'stroke'

  let x: number
  let y: number
  let w: number
  let h: number
  let angle: number

  if (zone < 0.4) {
    // Round blooming blotches right off the right side/tail
    x = W * (0.6 + Math.random() * 0.24)
    y = H * (0.26 + Math.random() * 0.48)
    if (kind === 'round') {
      const base = persistent ? 105 + Math.random() * 75 : 52 + Math.random() * 58
      w = base * (0.88 + Math.random() * 0.32)
      h = base * (0.86 + Math.random() * 0.3)
    } else {
      w = persistent ? 140 + Math.random() * 80 : 80 + Math.random() * 65
      h = persistent ? 68 + Math.random() * 34 : 40 + Math.random() * 28
    }
    angle = (Math.random() - 0.5) * Math.PI
  } else if (zone < 0.7) {
    // Top rim organic round blooms
    x = W * (0.08 + Math.random() * 0.62)
    y = H * (0.2 + Math.random() * 0.14)
    if (kind === 'round') {
      const base = persistent ? 96 + Math.random() * 72 : 48 + Math.random() * 52
      w = base * (0.9 + Math.random() * 0.34)
      h = base * (0.85 + Math.random() * 0.28)
    } else {
      w = persistent ? 150 + Math.random() * 80 : 85 + Math.random() * 65
      h = persistent ? 64 + Math.random() * 32 : 38 + Math.random() * 26
    }
    angle = (Math.random() - 0.5) * 1.4
  } else {
    // Bottom rim organic round blooms
    x = W * (0.08 + Math.random() * 0.64)
    y = H * (0.66 + Math.random() * 0.14)
    if (kind === 'round') {
      const base = persistent ? 98 + Math.random() * 74 : 50 + Math.random() * 54
      w = base * (0.9 + Math.random() * 0.34)
      h = base * (0.85 + Math.random() * 0.28)
    } else {
      w = persistent ? 150 + Math.random() * 80 : 85 + Math.random() * 65
      h = persistent ? 64 + Math.random() * 32 : 38 + Math.random() * 26
    }
    angle = (Math.random() - 0.5) * 1.4
  }

  const life = persistent ? 2.2 + Math.random() * 2.6 : 0.45 + Math.random() * 0.75
  return {
    x,
    y,
    w,
    h,
    angle,
    kind,
    spriteIdx:
      kind === 'round'
        ? Math.floor(Math.random() * roundCount)
        : Math.floor(Math.random() * BRUSH_SRCS.length),
    flipX: Math.random() > 0.5,
    flipY: Math.random() > 0.5,
    age: initial ? Math.random() * life : 0,
    life,
    fadeInFrac: persistent ? 0.18 : 0.2,
    fadeOutFrac: persistent ? 0.32 : 0.4,
    darkWeight: persistent ? 0.38 + Math.random() * 0.35 : 0.18 + Math.random() * 0.3,
    vx: (Math.random() - 0.38) * (persistent ? 4 : 13),
    vy: (Math.random() - 0.5) * (persistent ? 3.5 : 11),
  }
}

export function PaintSplash({
  accent,
  secondaryAccent,
  darkAccent,
  activeKey,
}: PaintSplashProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 860
    const H = 310
    canvas.width = W
    canvas.height = H

    const maskCanvas = document.createElement('canvas')
    maskCanvas.width = W
    maskCanvas.height = H
    const mctx = maskCanvas.getContext('2d')
    if (!mctx) return

    const rimCanvas = document.createElement('canvas')
    rimCanvas.width = W
    rimCanvas.height = H
    const rctx = rimCanvas.getContext('2d')
    if (!rctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // 6 distinct organic round watercolor dab sprites
    const roundDabs = Array.from({ length: 6 }, (_, i) => createRoundWatercolorDab(i + 1))

    let loadedCount = 0
    const strokeImages: HTMLImageElement[] = BRUSH_SRCS.map((src) => {
      const img = new Image()
      img.onload = () => {
        loadedCount += 1
        if (loadedCount === BRUSH_SRCS.length) {
          drawFrame(0)
        }
      }
      img.src = src
      return img
    })

    // Organic overlapping round watercolor core puddles covering the entire word to the left edge
    const corePuddles = [
      { x: W * 0.05, y: H * 0.46, w: 235, h: 215, dabIdx: 0, phase: 0.0 },
      { x: W * 0.2, y: H * 0.48, w: 230, h: 210, dabIdx: 1, phase: 1.2 },
      { x: W * 0.36, y: H * 0.5, w: 225, h: 205, dabIdx: 2, phase: 2.5 },
      { x: W * 0.52, y: H * 0.49, w: 220, h: 200, dabIdx: 3, phase: 3.7 },
      { x: W * 0.67, y: H * 0.51, w: 205, h: 190, dabIdx: 4, phase: 4.9 },
    ]

    const persistentStamps: BlotchStamp[] = Array.from({ length: 10 }, () =>
      createStamp(W, H, true, roundDabs.length, true)
    )
    const fastStamps: BlotchStamp[] = Array.from({ length: 10 }, () =>
      createStamp(W, H, false, roundDabs.length, true)
    )

    const drawSpriteTo = (
      target: CanvasRenderingContext2D,
      source: CanvasImageSource,
      x: number,
      y: number,
      w: number,
      h: number,
      angle: number,
      flipX: boolean,
      flipY: boolean,
      alpha: number
    ) => {
      if (w <= 2 || h <= 2 || alpha <= 0.01) return
      target.save()
      target.globalAlpha = alpha
      target.translate(x, y)
      target.rotate(angle)
      target.scale(flipX ? -1 : 1, flipY ? -1 : 1)
      target.drawImage(source, -w * 0.5, -h * 0.5, w, h)
      target.restore()
    }

    let elapsed = 0
    let lastTime = performance.now()
    let rafId = 0

    const drawFrame = (dt: number) => {
      elapsed += dt

      mctx.clearRect(0, 0, W, H)
      rctx.clearRect(0, 0, W, H)
      ctx.clearRect(0, 0, W, H)

      // 1. Overlapping round watercolor core puddles (zero rectangular bar silhouette!)
      for (let i = 0; i < corePuddles.length; i++) {
        const c = corePuddles[i]
        const dab = roundDabs[c.dabIdx]
        const breathe = 1 + Math.sin(elapsed * 1.0 + c.phase) * 0.04
        const rot = Math.sin(elapsed * 0.45 + c.phase) * 0.14
        const dy = Math.cos(elapsed * 0.8 + c.phase) * 5

        drawSpriteTo(
          rctx,
          dab,
          c.x,
          c.y + dy,
          c.w * breathe * 1.09,
          c.h * breathe * 1.11,
          rot,
          i % 2 === 1,
          false,
          0.95
        )
        drawSpriteTo(
          mctx,
          dab,
          c.x,
          c.y + dy,
          c.w * breathe,
          c.h * breathe,
          rot,
          i % 2 === 1,
          false,
          1
        )
      }

      const processStamps = (list: BlotchStamp[], persistent: boolean) => {
        for (let i = 0; i < list.length; i++) {
          const s = list[i]
          s.age += dt
          s.x += s.vx * dt
          s.y += s.vy * dt
          if (s.age >= s.life) {
            list[i] = createStamp(W, H, persistent, roundDabs.length, false)
            continue
          }

          const p = s.age / s.life
          let env: number
          if (p < s.fadeInFrac) {
            const t = p / s.fadeInFrac
            env = 1 - (1 - t) * (1 - t)
          } else if (p < 1 - s.fadeOutFrac) {
            env = 1
          } else {
            const t = (1 - p) / s.fadeOutFrac
            env = Math.max(0, t * t)
          }

          const source: CanvasImageSource | undefined =
            s.kind === 'round'
              ? roundDabs[s.spriteIdx]
              : loadedCount === BRUSH_SRCS.length
                ? strokeImages[s.spriteIdx]
                : roundDabs[s.spriteIdx % roundDabs.length]

          if (!source) continue
          const scale = 0.55 + env * 0.5

          // Darker pooled watercolor rim
          drawSpriteTo(
            rctx,
            source,
            s.x,
            s.y,
            s.w * scale * 1.1,
            s.h * scale * 1.12,
            s.angle,
            s.flipX,
            s.flipY,
            env * 0.92
          )
          // Brighter inner pigment core
          drawSpriteTo(
            mctx,
            source,
            s.x,
            s.y,
            s.w * scale * 0.94,
            s.h * scale * 0.92,
            s.angle,
            s.flipX,
            s.flipY,
            env * (1 - s.darkWeight * 0.35)
          )
        }
      }

      processStamps(persistentStamps, true)
      processStamps(fastStamps, false)

      // 2. Tint outer rim layer with richer darker pigment
      rctx.save()
      rctx.globalCompositeOperation = 'source-in'
      const rimGrad = rctx.createLinearGradient(0, 0, W, H)
      rimGrad.addColorStop(0, darkAccent)
      rimGrad.addColorStop(0.65, darkAccent)
      rimGrad.addColorStop(1, accent)
      rctx.fillStyle = rimGrad
      rctx.fillRect(0, 0, W, H)
      rctx.restore()

      // 3. Tint inner core layer with glowing pigment + mottled painterly variation
      mctx.save()
      mctx.globalCompositeOperation = 'source-in'
      const bodyGrad = mctx.createRadialGradient(
        W * 0.38,
        H * 0.48,
        30,
        W * 0.42,
        H * 0.5,
        W * 0.52
      )
      bodyGrad.addColorStop(0, secondaryAccent)
      bodyGrad.addColorStop(0.45, accent)
      bodyGrad.addColorStop(1, darkAccent)
      mctx.fillStyle = bodyGrad
      mctx.fillRect(0, 0, W, H)

      mctx.globalCompositeOperation = 'source-atop'
      for (let i = 0; i < 5; i++) {
        const mx = W * (0.12 + i * 0.16) + Math.sin(elapsed * 0.7 + i * 2) * 14
        const my = H * (0.34 + (i % 2) * 0.32)
        const mg = mctx.createRadialGradient(mx, my, 8, mx, my, 125)
        mg.addColorStop(0, i % 2 === 0 ? `${darkAccent}66` : `${secondaryAccent}55`)
        mg.addColorStop(1, 'transparent')
        mctx.fillStyle = mg
        mctx.fillRect(mx - 130, my - 130, 260, 260)
      }
      mctx.restore()

      ctx.drawImage(rimCanvas, 0, 0)
      ctx.drawImage(maskCanvas, 0, 0)
    }

    drawFrame(0)

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05)
      lastTime = now
      drawFrame(dt)
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick)
      }
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick)
    }

    return () => cancelAnimationFrame(rafId)
  }, [accent, secondaryAccent, darkAccent, activeKey])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  )
}
