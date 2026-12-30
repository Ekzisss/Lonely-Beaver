import { useLanguage } from '../language'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ExternalLink } from 'lucide-react'
import type { GameEntry } from '../data/menuData'

interface BeaverStageProps {
  activeGame: GameEntry
  onOpen: (game: GameEntry) => void
}

export function BeaverStage({ activeGame, onOpen }: BeaverStageProps) {
  const ru = useLanguage() === 'ru'
  const emblemRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = emblemRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * -24
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -16
      xTo(nx)
      yTo(ny)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    if (!emblemRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.fromTo(
      emblemRef.current,
      { scale: 0.94, opacity: 0.6 },
      { scale: 1, opacity: 1, duration: 0.28, ease: 'power3.out' }
    )
  }, [activeGame.id])

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col items-center justify-center pr-6 sm:pr-12"
    >
      {/* Authentic Lonely Beaver woodcut/twig wordmark extracted from user's 4K video */}
      <div className="studio-wordmark pointer-events-none absolute top-6 right-1/2 translate-x-1/2 md:top-8 md:right-48 md:translate-x-0 lg:right-60">
        <img
          src="/assets/lonely-beaver-wordmark.png"
          alt="Lonely Beaver"
          className="h-11 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.9)] sm:h-14 lg:h-16"
        />
      </div>

      {/* Main dramatic game centerpiece */}
      <div
        ref={emblemRef}
        className="relative -mt-10 flex flex-col items-center justify-center text-center"
      >
        <div className="relative flex h-64 w-64 items-center justify-center sm:h-76 sm:w-76 lg:h-[21.5rem] lg:w-[21.5rem]">
          <div
            className="animate-compass-reverse pointer-events-none absolute inset-0 rounded-full border border-dashed border-[var(--parchment)]/30"
            style={{ boxShadow: `0 0 90px ${activeGame.accent}38` }}
          />
          <div
            className="pointer-events-none absolute inset-5 rounded-full opacity-40 blur-2xl transition-colors duration-500"
            style={{ backgroundColor: activeGame.accent }}
          />

          <button
            type="button"
            onClick={() => onOpen(activeGame)}
            className="group relative flex h-56 w-56 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[var(--parchment)]/55 bg-[var(--ink)]/70 shadow-[0_18px_40px_rgba(0,0,0,0.85)] transition-transform duration-300 hover:scale-105 sm:h-68 sm:w-68 lg:h-76 lg:w-76"
            aria-label={ru ? `Перейти на страницу игры ${activeGame.label}` : `Open ${activeGame.label} game page`}
          >
            <img
              src={activeGame.icon}
              alt={activeGame.label}
              className="h-full w-full object-cover"
              style={{ imageRendering: activeGame.id === 'tap-forge' ? 'pixelated' : 'auto' }}
            />
          </button>

          <img
            src="/assets/beaver-icon.webp"
            alt="Lonely Beaver"
            className="pointer-events-none absolute right-2 bottom-2 h-14 w-14 rounded-full border border-[var(--parchment)]/60 bg-[var(--ink)]/90 p-1 shadow-xl"
          />
        </div>

        <div className="relative isolate mt-5 max-w-md px-4 before:absolute before:-inset-x-16 before:-inset-y-10 before:-z-10 before:bg-[radial-gradient(ellipse,#000b_45%,transparent_72%)]">
          <p className="font-editorial text-lg leading-snug text-[var(--parchment)]/92 sm:text-xl">
            {activeGame.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpen(activeGame)}
              className="ribbon-cut inline-flex cursor-pointer items-center gap-2 bg-[var(--parchment)] px-5 py-2 text-xs font-bold tracking-wider text-[var(--ink)] uppercase transition-colors hover:bg-[var(--amber)]"
            >
              {ru ? 'Открыть страницу игры' : 'Open game page'}
            </button>

            {activeGame.storeUrl && (
              <a
                href={activeGame.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ribbon-cut inline-flex items-center gap-2 px-5 py-2 text-xs font-bold tracking-wider text-[var(--ink)] uppercase transition-opacity hover:opacity-90"
                style={{ backgroundColor: activeGame.accent }}
              >
                {activeGame.storeLabel ?? 'Google Play'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
