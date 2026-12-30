import { useEffect, useRef } from 'react'
import { useIsPresent } from 'motion/react'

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
  offsetX: number
  offsetY: number
  w: number
  h: number
  angle: number
  kind: 'round' | 'stroke'
  spriteIdx: number
  flipX: boolean
  flipY: boolean
  age: number
  life: number
  darkWeight: number
  anchor: { x: number; y: number; phase: number }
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

  const pixels = ctx.createImageData(size, size)
  const field = new Float32Array(size * size)
  let amplitude = 0.38
  for (const step of [40, 20, 10, 5, 2, 1]) {
    const stride = size / step + 1
    const grid = Float32Array.from({ length: stride * stride }, () => rand() - 0.5)
    for (let y = 0; y < size; y++) {
      const fy = (y % step) / step
      for (let x = 0; x < size; x++) {
        const fx = (x % step) / step
        const i = Math.floor(y / step) * stride + Math.floor(x / step)
        const top = grid[i] * (1 - fx) + grid[i + 1] * fx
        const bottom = grid[i + stride] * (1 - fx) + grid[i + stride + 1] * fx
        field[y * size + x] += amplitude * (top * (1 - fy) + bottom * fy)
      }
    }
    amplitude *= 0.74
  }

  for (let i = 0; i < field.length; i++) {
    const x = (i % size) / size - 0.5
    const y = Math.floor(i / size) / size - 0.5
    const distance = Math.sqrt(x * x + y * y)
    const edge = 0.36 - distance + field[i] * 0.58
    pixels.data[i * 4 + 3] = Math.min(edge * 6800, (0.5 - distance) * 5100)
  }
  ctx.putImageData(pixels, 0, 0)
  return c
}

function createStamp(
  puddles: BlotchStamp['anchor'][],
  persistent: boolean,
  roundCount: number,
  initial = false
): BlotchStamp {
  const zone = Math.random()
  // ~80% round organic watercolor blotches, ~20% short dry-brush streaks for variety
  const kind: 'round' | 'stroke' = Math.random() < 0.8 ? 'round' : 'stroke'

  const tail = zone < 0.4
  const anchor = tail ? puddles[puddles.length - 1] : puddles[Math.floor(Math.random() * puddles.length)]
  const direction = tail
    ? (Math.random() - 0.5) * Math.PI
    : (zone < 0.7 ? -1 : 1) * (0.25 + Math.random() * 0.5) * Math.PI
  const distance = 39 + Math.random() * 11
  let w: number
  let h: number
  let angle: number

  if (zone < 0.4) {
    // Round blooming blotches right off the right side/tail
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

  const life = persistent ? 0.26 + Math.random() * 0.28 : 0.075 + Math.random() * 0.09
  return {
    anchor,
    offsetX: Math.cos(direction) * distance,
    offsetY: Math.sin(direction) * distance,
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
    darkWeight: persistent ? 0.38 + Math.random() * 0.35 : 0.18 + Math.random() * 0.3,
  }
}

let dabCache: HTMLCanvasElement[] | undefined

export function PaintSplash({
  accent,
  secondaryAccent,
  darkAccent,
  activeKey,
}: PaintSplashProps) {
  const present = useIsPresent()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !present) return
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

    dabCache ??= Array.from({ length: 6 }, (_, i) => createRoundWatercolorDab(i + 1))
    const roundDabs = dabCache

    let loadedCount = 0
    const strokeImages: HTMLImageElement[] = BRUSH_SRCS.map((src) => {
      const img = new Image()
      img.onload = () => {
        loadedCount += 1
        if (reducedMotion && loadedCount === BRUSH_SRCS.length) {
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
      createStamp(corePuddles, true, roundDabs.length, true)
    )
    const fastStamps: BlotchStamp[] = Array.from({ length: 10 }, () =>
      createStamp(corePuddles, false, roundDabs.length, true)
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
    const puddleY = (p: BlotchStamp['anchor']) => p.y + Math.cos(elapsed * 0.8 + p.phase) * 5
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
        const previous = corePuddles[i - 1]
        if (previous) {
          const midX = (previous.x + c.x) / 2
          const midY = (puddleY(previous) + puddleY(c)) / 2
          drawSpriteTo(mctx, roundDabs[i + 1], midX, midY, 230, 202, c.phase, false, false, 1)
        }
        const dab = roundDabs[c.dabIdx]
        const breathe = 1 + Math.sin(elapsed * 1.0 + c.phase) * 0.04
        const rot = Math.sin(elapsed * 0.45 + c.phase) * 0.14
        const y = puddleY(c)

        drawSpriteTo(
          rctx,
          dab,
          c.x,
          y,
          c.w * breathe * 1.025,
          c.h * breathe * 1.035,
          rot,
          i % 2 === 1,
          false,
          0.95
        )
        drawSpriteTo(
          mctx,
          dab,
          c.x,
          y,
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
          list[i].age += dt
          if (list[i].age >= list[i].life) {
            list[i] = createStamp(corePuddles, persistent, roundDabs.length)
          }
          const s = list[i]
          const source: CanvasImageSource | undefined =
            s.kind === 'round'
              ? roundDabs[s.spriteIdx]
              : loadedCount === BRUSH_SRCS.length
                ? strokeImages[s.spriteIdx]
                : roundDabs[s.spriteIdx % roundDabs.length]

          if (!source) continue
          const x = s.anchor.x + s.offsetX
          const y = puddleY(s.anchor) + s.offsetY

          // Darker pooled watercolor rim
          drawSpriteTo(
            rctx,
            source,
            x,
            y,
            s.w * 1.02,
            s.h * 1.03,
            s.angle,
            s.flipX,
            s.flipY,
            0.65
          )
          // Brighter inner pigment core
          drawSpriteTo(
            mctx,
            source,
            x,
            y,
            s.w * 0.94,
            s.h * 0.92,
            s.angle,
            s.flipX,
            s.flipY,
            1 - s.darkWeight * 0.35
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
      bodyGrad.addColorStop(0, accent)
      bodyGrad.addColorStop(0.38, secondaryAccent)
      bodyGrad.addColorStop(1, accent)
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
      const interval = 1000 / 15
      const delta = now - lastTime
      if (delta >= interval) {
        lastTime = now - (delta % interval)
        drawFrame(Math.min(Math.floor(delta / interval), 3) / 15)
      }
      rafId = requestAnimationFrame(tick)
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(rafId)
      for (const img of strokeImages) img.onload = null
    }
  }, [accent, secondaryAccent, darkAccent, activeKey, present])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  )
}
