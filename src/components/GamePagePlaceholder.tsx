import { useLanguage } from '../language'
import { useEffect } from 'react'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import type { GameEntry } from '../data/menuData'

interface GamePagePlaceholderProps {
  game: GameEntry
  onBack: () => void
}

export function GamePagePlaceholder({ game, onBack }: GamePagePlaceholderProps) {
  const ru = useLanguage() === 'ru'
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault()
        onBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  return (
    <div className="relative flex min-h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[var(--ink)] px-6 py-16 text-[var(--parchment)]">
      {/* Subtle game accent ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${game.accent}, transparent 62%)`,
        }}
      />

      {/* Top bar */}
      <header className="fixed top-0 right-0 left-0 z-20 flex items-center justify-between px-6 py-6 sm:px-10">
        <button
          type="button"
          onClick={onBack}
          className="ribbon-cut inline-flex cursor-pointer items-center gap-2 bg-[var(--parchment)] px-5 py-2 text-xs font-bold tracking-wider text-[var(--ink)] uppercase transition-colors hover:bg-[var(--amber)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {ru ? 'Назад в меню' : 'Back to menu'}
        </button>

        <img
          src="/assets/lonely-beaver-wordmark.png"
          alt="Lonely Beaver"
          className="h-9 w-auto object-contain opacity-90 sm:h-11"
        />
      </header>

      {/* Placeholder card */}
      <main className="relative z-10 flex w-full max-w-2xl flex-col items-center border-2 border-[var(--parchment)]/55 bg-[var(--ink-soft)]/90 p-8 text-center shadow-[14px_14px_0_rgba(0,0,0,0.85)] sm:p-12">
        <div
          className="absolute top-0 right-0 left-0 h-1.5"
          style={{ backgroundColor: game.accent }}
        />

        <img
          src={game.icon}
          alt={game.label}
          className="h-24 w-24 rounded-2xl border-2 border-[var(--parchment)]/50 object-cover shadow-xl sm:h-28 sm:w-28"
          style={{ imageRendering: game.id === 'tap-forge' ? 'pixelated' : 'auto' }}
        />

        <span className="ribbon-cut mt-6 inline-block bg-[var(--parchment)] px-3.5 py-0.5 text-[0.6875rem] font-bold tracking-widest text-[var(--ink)] uppercase">
          {game.subtitle}
        </span>

        <h1 className="font-metaphor mt-3 text-4xl font-black tracking-tight text-[var(--parchment)] sm:text-5xl">
          {game.label}
        </h1>

        <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--parchment-dim)]">
          {ru ? 'Отдельная страница игры пока в разработке — здесь появятся геймплей, скриншоты, девлоги и подробности.' : 'This page is under development. Gameplay, screenshots and developer updates are coming soon.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {game.storeUrl && (
            <a
              href={game.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ribbon-cut inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold tracking-wider text-[var(--ink)] uppercase transition-opacity hover:opacity-90"
              style={{ backgroundColor: game.accent }}
            >
              {game.storeLabel ?? 'Открыть в Google Play'}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--parchment)]/45 px-5 py-2.5 text-xs font-bold tracking-wider text-[var(--parchment)] uppercase transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
          >
            {ru ? 'Вернуться к списку игр' : 'Back to all games'}
          </button>
        </div>
      </main>
    </div>
  )
}
