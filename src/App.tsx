import { useCallback, useEffect, useState } from 'react'
import { BeaverStage } from './components/BeaverStage'
import { CompassOverlay } from './components/CompassOverlay'
import { GamePagePlaceholder } from './components/GamePagePlaceholder'
import { MetaphorCanvas } from './components/MetaphorCanvas'
import { RadialMenu } from './components/RadialMenu'
import { GAMES, type GameEntry } from './data/menuData'

function getGameFromHash(): GameEntry | null {
  const match = window.location.hash.match(/^#\/game\/([^/?#]+)/)
  if (!match) return null
  return GAMES.find((g) => g.id === match[1]) ?? null
}

export function App() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [currentPageGame, setCurrentPageGame] = useState<GameEntry | null>(() => getGameFromHash())
  const [transitioning, setTransitioning] = useState(false)

  const activeGame = GAMES[activeIndex]

  const openGamePage = useCallback(
    (game: GameEntry) => {
      if (transitioning) return
      const idx = GAMES.findIndex((g) => g.id === game.id)
      if (idx >= 0) setActiveIndex(idx)

      setTransitioning(true)
      window.setTimeout(() => {
        window.location.hash = `#/game/${game.id}`
        setCurrentPageGame(game)
        setTransitioning(false)
      }, 320)
    },
    [transitioning]
  )

  const returnToMenu = useCallback(() => {
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search)
    }
    setCurrentPageGame(null)
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPageGame(getGameFromHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (currentPageGame) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (transitioning) return

      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        setActiveIndex((prev) => (prev + 1) % GAMES.length)
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        setActiveIndex((prev) => (prev - 1 + GAMES.length) % GAMES.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        openGamePage(GAMES[activeIndex])
      }
    }

    let wheelLock = 0
    const onWheel = (e: WheelEvent) => {
      if (transitioning) return
      const now = performance.now()
      if (now - wheelLock < 140) return
      if (Math.abs(e.deltaY) < 12) return
      wheelLock = now
      setActiveIndex((prev) =>
        e.deltaY > 0 ? (prev + 1) % GAMES.length : (prev - 1 + GAMES.length) % GAMES.length
      )
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('wheel', onWheel)
    }
  }, [activeIndex, currentPageGame, transitioning, openGamePage])

  if (currentPageGame) {
    return <GamePagePlaceholder game={currentPageGame} onBack={returnToMenu} />
  }

  const gamesCountLabel = String(GAMES.length).padStart(2, '0')

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[var(--ink)] text-[var(--parchment)] select-none">
      {/* Dark painterly mixed-media crimson & ink canvas */}
      <MetaphorCanvas accentHex={activeGame.accent} />

      {/* Compass geometry, top-right oversized numeral + snapping COMMAND wheel */}
      <CompassOverlay
        activeNum={activeGame.num}
        activeIndex={activeIndex}
        accent={activeGame.accent}
      />

      {/* Main split stage: curved radial game list on left, active game centerpiece on right */}
      <main className="relative z-20 grid h-full w-full grid-cols-1 items-center md:grid-cols-12">
        <div className="flex h-full items-center md:col-span-5 lg:col-span-5">
          <RadialMenu
            activeIndex={activeIndex}
            onHover={setActiveIndex}
            onSelect={openGamePage}
            exiting={transitioning}
          />
        </div>

        <div className="hidden h-full items-center justify-center md:col-span-7 md:flex lg:col-span-7">
          <BeaverStage
            activeGame={activeGame}
            onOpen={openGamePage}
            exiting={transitioning}
          />
        </div>
      </main>

      {/* Bottom-right angled parchment stat bars & keybind legend */}
      <div
        className={`pointer-events-auto fixed right-0 bottom-4 z-30 flex flex-col items-end gap-2 transition-transform duration-300 ${
          transitioning ? 'translate-x-12 scale-x-125 opacity-0' : 'translate-x-0 scale-x-100 opacity-100'
        }`}
      >
        <div className="stat-bar-cut distressed-bar flex w-60 items-center justify-between bg-[var(--parchment)] py-1.5 pr-5 pl-6 text-[var(--ink)] shadow-[0_8px_20px_rgba(0,0,0,0.65)] sm:w-72">
          <div className="flex flex-col leading-none">
            <span className="text-[9px] font-bold tracking-[0.18em] text-[var(--ink)]/70 uppercase">
              GAMES
            </span>
            <span className="font-metaphor text-xs font-black">{activeGame.platform}</span>
          </div>
          <span className="font-editorial text-2xl leading-none font-bold tracking-tight sm:text-3xl">
            {gamesCountLabel}
          </span>
        </div>

        <div className="stat-bar-cut distressed-bar flex w-60 items-center justify-between bg-[var(--parchment)] py-1.5 pr-5 pl-6 text-[var(--ink)] shadow-[0_8px_20px_rgba(0,0,0,0.65)] sm:w-72">
          <div className="flex flex-col leading-none">
            <span className="text-[9px] font-bold tracking-[0.18em] text-[var(--ink)]/70 uppercase">
              STATUS
            </span>
            <span className="font-metaphor text-xs font-black">{activeGame.status}</span>
          </div>
          <span className="font-editorial text-2xl leading-none font-bold tracking-tight sm:text-3xl">
            {activeGame.year}
          </span>
        </div>

        <div className="mt-1 mr-4 flex items-center gap-3 rounded-sm bg-[var(--ink)]/85 px-3 py-1 text-[11px] text-[var(--parchment)] backdrop-blur-sm">
          <button
            type="button"
            onClick={() => openGamePage(activeGame)}
            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--amber)]"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--parchment)] text-[9px] font-black text-[var(--ink)]">
              ↵
            </span>
            Выбрать
          </button>
        </div>
      </div>

      {/* Painterly crimson-and-ink wipe overlay during transition to game page */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ${
          transitioning ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: `radial-gradient(circle at 25% 50%, ${activeGame.accent}cc 0%, #5c1412ee 45%, #080706 100%)`,
        }}
      />
    </div>
  )
}

export default App
