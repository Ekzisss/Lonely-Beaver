import { useLanguage } from '../language'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

interface CompassOverlayProps {
  activeNum: string
  activeIndex: number
  accent: string
}

const DIAL_TICKS = Array.from({ length: 36 }, (_, i) => {
  const angle = (i * 10 * Math.PI) / 180
  const rInner = i % 3 === 0 ? 184 : 191
  const rOuter = 200
  return {
    x1: 1318 + Math.cos(angle) * rInner,
    y1: 146 + Math.sin(angle) * rInner,
    x2: 1318 + Math.cos(angle) * rOuter,
    y2: 146 + Math.sin(angle) * rOuter,
    major: i % 3 === 0,
  }
})

const MAIN_ARC_TICKS = Array.from({ length: 28 }, (_, i) => {
  const deg = -55 + i * 7.5
  const rad = (deg * Math.PI) / 180
  const rInner = i % 4 === 0 ? 378 : 384
  const rOuter = 392
  return {
    x1: 960 + Math.cos(rad) * rInner,
    y1: 360 + Math.sin(rad) * rInner,
    x2: 960 + Math.cos(rad) * rOuter,
    y2: 360 + Math.sin(rad) * rOuter,
    major: i % 4 === 0,
  }
})

const AXIS_TICKS_H = Array.from({ length: 17 }, (_, i) => 940 + i * 28)
const AXIS_TICKS_V = Array.from({ length: 14 }, (_, i) => 220 + i * 38)

const CROSSHAIRS: Array<{ x: number; y: number; s: number; o: number }> = [
  { x: 1052, y: 502, s: 14, o: 0.6 },
  { x: 1352, y: 502, s: 18, o: 0.72 },
  { x: 1352, y: 628, s: 14, o: 0.65 },
  { x: 1185, y: 360, s: 12, o: 0.55 },
  { x: 892, y: 718, s: 16, o: 0.62 },
  { x: 742, y: 214, s: 11, o: 0.45 },
  { x: 1218, y: 246, s: 10, o: 0.5 },
  { x: 658, y: 572, s: 11, o: 0.42 },
]

export function CompassOverlay({
  activeNum,
  activeIndex,
  accent,
}: CompassOverlayProps) {
  const ru = useLanguage() === 'ru'
  const numRef = useRef<HTMLDivElement>(null)
  const wheelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (numRef.current) {
      gsap.fromTo(
        numRef.current,
        { y: -26, scale: 1.22, opacity: 0.2 },
        { y: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'power3.out' }
      )
    }

    if (wheelRef.current) {
      gsap.to(wheelRef.current, {
        rotation: activeIndex * 65 + 18,
        duration: 0.42,
        ease: 'back.out(1.4)',
      })
    }
  }, [activeNum, activeIndex])

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Distressed architectural drafting lines, compass arcs, reticles & crosshairs */}
      <svg
        viewBox="0 0 1440 810"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Procedural chalk / eroded ink noise for worn-out gaps along strokes */}
          <filter id="grunge-noise-soft" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.022"
              numOctaves="4"
              seed="11"
              result="coarse"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.095"
              numOctaves="3"
              seed="29"
              result="fine"
            />
            <feBlend in="coarse" in2="fine" mode="multiply" result="combined" />
            <feColorMatrix
              in="combined"
              type="matrix"
              values="
                0 0 0 0 1
                0 0 0 0 1
                0 0 0 0 1
                2.6 0 0 0 -0.25"
            />
          </filter>

          <filter id="grunge-noise-heavy" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.024 0.03"
              numOctaves="4"
              seed="43"
              result="n1"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.14"
              numOctaves="2"
              seed="7"
              result="n2"
            />
            <feBlend in="n1" in2="n2" mode="multiply" result="mix" />
            <feColorMatrix
              in="mix"
              type="matrix"
              values="
                0 0 0 0 1
                0 0 0 0 1
                0 0 0 0 1
                3.2 0 0 0 -0.52"
            />
          </filter>

          {/* Subtle dry-chalk edge displacement so hairlines feel hand-etched */}
          <filter id="chalk-edge" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.075"
              numOctaves="2"
              seed="19"
              result="dispNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="dispNoise"
              scale="1.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <mask id="wear-mask-medium">
            <rect width="1440" height="810" fill="white" filter="url(#grunge-noise-soft)" />
          </mask>

          <mask id="wear-mask-heavy">
            <rect width="1440" height="810" fill="white" filter="url(#grunge-noise-heavy)" />
          </mask>

          <linearGradient id="fade-h" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FCE8C8" stopOpacity="0" />
            <stop offset="22%" stopColor="#FCE8C8" stopOpacity="0.48" />
            <stop offset="78%" stopColor="#FCE8C8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FCE8C8" stopOpacity="0.12" />
          </linearGradient>

          <linearGradient id="fade-v" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCE8C8" stopOpacity="0" />
            <stop offset="20%" stopColor="#FCE8C8" stopOpacity="0.45" />
            <stop offset="82%" stopColor="#FCE8C8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FCE8C8" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id="fade-diag" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FCE8C8" stopOpacity="0.05" />
            <stop offset="35%" stopColor="#FCE8C8" stopOpacity="0.58" />
            <stop offset="75%" stopColor="#FCE8C8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FCE8C8" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="fade-diag-rev" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCE8C8" stopOpacity="0.04" />
            <stop offset="40%" stopColor="#FCE8C8" stopOpacity="0.42" />
            <stop offset="80%" stopColor="#FCE8C8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FCE8C8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Primary worn drafting arcs, rings & guide lines */}
        <g mask="url(#wear-mask-medium)" filter="url(#chalk-edge)">
          {/* Large concentric compass arcs framing the stage */}
          <circle cx="960" cy="360" r="468" stroke="#FCE8C8" strokeOpacity="0.22" strokeWidth="1" />
          <circle cx="960" cy="360" r="390" stroke="#FCE8C8" strokeOpacity="0.36" strokeWidth="1.2" />
          <circle
            cx="960"
            cy="360"
            r="356"
            stroke="#FCE8C8"
            strokeOpacity="0.2"
            strokeDasharray="2 7"
            strokeWidth="1"
          />
          <circle
            cx="960"
            cy="360"
            r="295"
            stroke="#FCE8C8"
            strokeOpacity="0.26"
            strokeDasharray="6 10"
            strokeWidth="1"
          />
          <circle cx="960" cy="360" r="228" stroke="#FCE8C8" strokeOpacity="0.18" strokeWidth="0.9" />

          {/* Sweeping partial architectural arcs */}
          <path
            d="M 1030 -40 A 560 560 0 0 1 1480 420"
            stroke="#FCE8C8"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <path
            d="M 520 840 A 510 510 0 0 1 1240 60"
            stroke="#FCE8C8"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <path
            d="M 740 -30 A 440 440 0 0 0 1440 310"
            stroke="#FCE8C8"
            strokeOpacity="0.26"
            strokeDasharray="16 8 3 8"
            strokeWidth="1"
          />

          {/* Lower-center-right concentric astrolabe reticle (inspired by reference) */}
          <g>
            <circle cx="892" cy="718" r="142" stroke="#FCE8C8" strokeOpacity="0.28" strokeWidth="1" />
            <circle
              cx="892"
              cy="718"
              r="112"
              stroke="#FCE8C8"
              strokeOpacity="0.34"
              strokeDasharray="24 8 4 8"
              strokeWidth="1"
            />
            <circle cx="892" cy="718" r="78" stroke="#FCE8C8" strokeOpacity="0.42" strokeWidth="1.15" />
            <circle
              cx="892"
              cy="718"
              r="46"
              stroke="#FCE8C8"
              strokeOpacity="0.3"
              strokeDasharray="3 5"
              strokeWidth="1"
            />
            <circle cx="892" cy="718" r="18" stroke="#FCE8C8" strokeOpacity="0.48" strokeWidth="1" />
            <circle cx="892" cy="718" r="3" fill="#FCE8C8" fillOpacity="0.55" />
          </g>

          {/* Upper-right astrolabe rings around COMMAND dial */}
          <circle cx="1318" cy="146" r="200" stroke="#FCE8C8" strokeOpacity="0.24" strokeWidth="1" />
          <circle
            cx="1318"
            cy="146"
            r="164"
            stroke="#FCE8C8"
            strokeOpacity="0.32"
            strokeDasharray="10 6"
            strokeWidth="1"
          />

          {/* Horizontal coordinate hairlines */}
          <line x1="560" y1="502" x2="1440" y2="502" stroke="url(#fade-h)" strokeWidth="1.1" />
          <line x1="880" y1="628" x2="1440" y2="628" stroke="url(#fade-h)" strokeWidth="1.1" />
          <line x1="680" y1="214" x2="1440" y2="214" stroke="url(#fade-h)" strokeWidth="0.9" />
          <line
            x1="440"
            y1="360"
            x2="1440"
            y2="360"
            stroke="url(#fade-h)"
            strokeOpacity="0.65"
            strokeDasharray="14 10"
            strokeWidth="0.85"
          />
          <line x1="780" y1="718" x2="1440" y2="718" stroke="url(#fade-h)" strokeWidth="0.9" />

          {/* Vertical coordinate hairlines */}
          <line x1="1352" y1="90" x2="1352" y2="810" stroke="url(#fade-v)" strokeWidth="1.2" />
          <line x1="1052" y1="0" x2="1052" y2="810" stroke="url(#fade-v)" strokeWidth="0.95" />
          <line x1="892" y1="380" x2="892" y2="810" stroke="url(#fade-v)" strokeWidth="0.9" />
          <line
            x1="1218"
            y1="0"
            x2="1218"
            y2="680"
            stroke="url(#fade-v)"
            strokeOpacity="0.7"
            strokeDasharray="4 9"
            strokeWidth="0.85"
          />
          <line x1="658" y1="80" x2="658" y2="740" stroke="url(#fade-v)" strokeOpacity="0.55" strokeWidth="0.8" />

          {/* Diagonal construction rays */}
          <line x1="740" y1="810" x2="1340" y2="210" stroke="url(#fade-diag)" strokeWidth="1.2" />
          <line x1="815" y1="810" x2="1440" y2="185" stroke="url(#fade-diag)" strokeOpacity="0.7" strokeWidth="0.9" />
          <line x1="1030" y1="0" x2="1420" y2="490" stroke="url(#fade-diag-rev)" strokeWidth="1.05" />
          <line x1="590" y1="0" x2="1210" y2="810" stroke="url(#fade-diag-rev)" strokeOpacity="0.55" strokeWidth="0.85" />
          <line
            x1="480"
            y1="660"
            x2="1120"
            y2="20"
            stroke="url(#fade-diag)"
            strokeOpacity="0.5"
            strokeDasharray="8 8"
            strokeWidth="0.85"
          />

          {/* Degree ticks along main compass arc */}
          {MAIN_ARC_TICKS.map((t, i) => (
            <line
              key={`mt-${i}`}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#FCE8C8"
              strokeOpacity={t.major ? 0.48 : 0.24}
              strokeWidth={t.major ? 1.15 : 0.8}
            />
          ))}

          {/* Degree ticks around upper-right dial */}
          {DIAL_TICKS.map((t, i) => (
            <line
              key={`dt-${i}`}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#FCE8C8"
              strokeOpacity={t.major ? 0.42 : 0.2}
              strokeWidth={t.major ? 1.1 : 0.75}
            />
          ))}

          {/* Fine ruler ticks along horizontal & vertical axes */}
          {AXIS_TICKS_H.map((x, i) => (
            <line
              key={`hx-${i}`}
              x1={x}
              y1={502 - (i % 4 === 0 ? 7 : 3.5)}
              x2={x}
              y2={502 + (i % 4 === 0 ? 7 : 3.5)}
              stroke="#FCE8C8"
              strokeOpacity={i % 4 === 0 ? 0.5 : 0.25}
              strokeWidth="0.9"
            />
          ))}

          {AXIS_TICKS_V.map((y, i) => (
            <line
              key={`vy-${i}`}
              x1={1352 - (i % 3 === 0 ? 7 : 3.5)}
              y1={y}
              x2={1352 + (i % 3 === 0 ? 7 : 3.5)}
              y2={y}
              stroke="#FCE8C8"
              strokeOpacity={i % 3 === 0 ? 0.5 : 0.24}
              strokeWidth="0.9"
            />
          ))}

          {/* Intersection crosshairs & small geometric diamonds */}
          {CROSSHAIRS.map((c, i) => (
            <g key={`ch-${i}`} stroke="#FCE8C8" strokeOpacity={c.o} strokeWidth="1">
              <line x1={c.x - c.s} y1={c.y} x2={c.x + c.s} y2={c.y} />
              <line x1={c.x} y1={c.y - c.s} x2={c.x} y2={c.y + c.s} />
              <path
                d={`M ${c.x} ${c.y - 4.5} L ${c.x + 4.5} ${c.y} L ${c.x} ${c.y + 4.5} L ${c.x - 4.5} ${c.y} Z`}
                strokeOpacity={c.o * 0.85}
                strokeWidth="0.85"
              />
            </g>
          ))}
        </g>

        {/* Layer 2: Heavily weathered / scuffed secondary geometric lines & scratches */}
        <g mask="url(#wear-mask-heavy)" filter="url(#chalk-edge)">
          <circle cx="960" cy="360" r="530" stroke="#FCE8C8" strokeOpacity="0.22" strokeWidth="1.4" />
          <line x1="0" y1="685" x2="980" y2="110" stroke="#FCE8C8" strokeOpacity="0.24" strokeWidth="1" />
          <line x1="420" y1="148" x2="1440" y2="148" stroke="#FCE8C8" strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="742" y1="0" x2="742" y2="810" stroke="#FCE8C8" strokeOpacity="0.18" strokeWidth="0.9" />
          <path
            d="M 110 790 Q 430 430 890 120"
            stroke="#FCE8C8"
            strokeOpacity="0.2"
            strokeWidth="1.1"
          />
          <path
            d="M 940 810 L 1440 310"
            stroke="#FCE8C8"
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />
          <circle cx="1352" cy="502" r="54" stroke="#FCE8C8" strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="1052" cy="502" r="32" stroke="#FCE8C8" strokeOpacity="0.25" strokeWidth="0.9" />
        </g>
      </svg>

      {/* Top-right oversized numeral + snapping COMMAND wheel (with distressed grunge wear) */}
      <div className="pointer-events-none fixed top-0 right-0 z-20 flex items-start justify-end p-2 sm:p-4">
        <div className="distressed-grunge relative h-44 w-44 sm:h-60 sm:w-60">
          <div
            ref={wheelRef}
            className="absolute right-2 bottom-2 h-32 w-32 overflow-hidden rounded-full border border-[var(--parchment)]/45 shadow-2xl sm:h-44 sm:w-44"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `conic-gradient(from 0deg, var(--parchment) 0deg 115deg, ${accent} 115deg 225deg, #12100E 225deg 315deg, #2a2420 315deg 360deg)`,
              }}
            />
            <div className="absolute inset-3 rounded-full border border-[#080706]/35" />
            <div className="absolute top-1/2 left-0 right-0 h-px -rotate-24 bg-[#080706]/55" />
            <div className="absolute top-0 bottom-0 left-1/2 w-px rotate-32 bg-[var(--parchment)]/55" />
          </div>

          <div className="font-metaphor absolute right-2 bottom-12 origin-center -rotate-90 bg-[var(--ink)]/80 px-2 py-0.5 text-[10px] font-bold tracking-[0.26em] text-[var(--parchment)] sm:right-3 sm:bottom-16 sm:text-xs">
            {ru ? 'ВЫБОР' : 'COMMAND'}
          </div>

          <div
            ref={numRef}
            className="font-metaphor pointer-events-none absolute top-0 right-6 select-none text-[7.5rem] leading-[0.82] font-black text-[var(--parchment)] drop-shadow-[0_12px_24px_rgba(0,0,0,0.88)] sm:top-1 sm:right-8 sm:text-[10rem]"
          >
            {activeNum}
          </div>
        </div>
      </div>
    </div>
  )
}
