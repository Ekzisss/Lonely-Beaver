import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { BeaverStage } from './components/BeaverStage'
import { CompassOverlay } from './components/CompassOverlay'
import { GamePagePlaceholder } from './components/GamePagePlaceholder'
import { MetaphorCanvas } from './components/MetaphorCanvas'
import { BackgroundPicker } from './components/BackgroundPicker'
import { TapForgePage } from './components/TapForgePage'
import { RadialMenu } from './components/RadialMenu'
import { Seo, englishStudioTitle, studioTitle } from './Seo'
import { LanguageContext, readLanguage, saveLanguage, useLanguage, type Language } from './language'
import { GAMES, englishGames, gamePath, type GameEntry } from './data/menuData'

function currentGame(games: GameEntry[]) {
  const path = location.hash.startsWith('#/game/') ? location.hash.slice(1) : location.pathname
  const id = path.match(/^\/game\/([^/?#]+)\/?$/)?.[1]
  return games.find(game => game.id === id) ?? null
}

export function App() {
  const [language, setLanguage] = useState(readLanguage)
  const games = language === 'ru' ? GAMES : englishGames
  const [currentPageGame, setCurrentPageGame] = useState(() => currentGame(games))
  const [activeIndex, setActiveIndex] = useState(() => currentPageGame ? games.indexOf(currentPageGame) : 0)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  function changeLanguage(next: Language) {
    setLanguage(next)
    saveLanguage(next)
  }

  const navigate = useCallback((game: GameEntry | null) => {
    history.pushState(null, '', game ? gamePath(game) : '/')
    setCurrentPageGame(game)
  }, [])
  const openGamePage = navigate
  const returnToMenu = useCallback(() => navigate(null), [navigate])

  useEffect(() => {
    const syncPage = () => {
      const game = currentGame(games)
      if (game) {
        setActiveIndex(games.indexOf(game))
        if (game.status === 'RELEASE' && location.hash.startsWith('#/game/')) {
          history.replaceState(null, '', gamePath(game))
        }
      }
      setCurrentPageGame(game)
    }
    syncPage()
    window.addEventListener('popstate', syncPage)
    window.addEventListener('hashchange', syncPage)
    return () => {
      window.removeEventListener('popstate', syncPage)
      window.removeEventListener('hashchange', syncPage)
    }
  }, [games])

  useEffect(() => {
    if (currentPageGame) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        setActiveIndex((prev) => (prev + 1) % GAMES.length)
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        setActiveIndex((prev) => (prev - 1 + GAMES.length) % GAMES.length)
      } else if (e.key === 'Enter' && !(e.target instanceof HTMLAnchorElement || e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        openGamePage(games[activeIndex])
      }
    }

    let wheelLock = 0
    const onWheel = (e: WheelEvent) => {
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
  }, [activeIndex, currentPageGame, games, openGamePage])

  return (
    <LanguageContext value={language}>
      <div className="relative h-dvh w-full overflow-hidden bg-[#fff8eb] text-[var(--parchment)]">
        <Seo
          language={language}
          game={currentPageGame?.status === 'RELEASE' ? currentPageGame : null}
          origin={new URL(import.meta.env.VITE_SITE_URL || location.origin).origin}
        />
        <AnimatePresence initial={false} mode="sync">
          <Scene key={currentPageGame ? 'game' : 'menu'} game={currentPageGame} accent={GAMES[activeIndex].accent}>
            {currentPageGame?.id === 'tap-forge' ? (
              <TapForgePage game={currentPageGame} onBack={returnToMenu} />
            ) : currentPageGame ? (
              <GamePagePlaceholder game={currentPageGame} onBack={returnToMenu} />
            ) : (
              <Menu changeLanguage={changeLanguage} activeIndex={activeIndex} setActiveIndex={setActiveIndex} openGamePage={openGamePage} />
            )}
          </Scene>
        </AnimatePresence>
      </div>
    </LanguageContext>
  )
}

interface SceneProps {
  game: GameEntry | null
  accent: string
  children: ReactNode
}

const menuClip = {
  visible: 'polygon(0% 0%, 100% 0%, 100% 100%, -45% 100%)',
  hidden: 'polygon(175% 0%, 100% 0%, 100% 100%, 130% 100%)',
}

const gameClip = {
  visible: 'polygon(0% 0%, 145% 0%, 100% 100%, 0% 100%)',
  hidden: 'polygon(0% 0%, -30% 0%, -75% 100%, 0% 100%)',
}

function Scene({ game, accent, children }: SceneProps) {
  const present = useIsPresent()
  const reducedMotion = useReducedMotion()
  const clip = game ? gameClip : menuClip
  const background = !game ? 6 : game.id === 'tap-forge' ? 7 : 5

  return (
    <motion.div
      className="game-scene absolute inset-0 bg-[var(--ink)]"
      inert={!present}
      initial={{ clipPath: clip.hidden }}
      animate={{ clipPath: clip.visible }}
      exit={{ clipPath: clip.hidden }}
      transition={{ duration: reducedMotion ? 0 : 0.72, ease: [0.65, 0, 0.35, 1] }}
    >
      {import.meta.env.DEV ? (
        <BackgroundPicker accentHex={accent} detail={!!game} defaultVariant={background} />
      ) : (
        <MetaphorCanvas accentHex={accent} variant={background} />
      )}
      <div className="relative h-full">{children}</div>
    </motion.div>
  )
}

interface MenuProps {
  changeLanguage: (language: Language) => void
  activeIndex: number
  setActiveIndex: (index: number) => void
  openGamePage: (game: GameEntry) => void
}

function Menu({ changeLanguage, activeIndex, setActiveIndex, openGamePage }: MenuProps) {
  const language = useLanguage()
  const ru = language === 'ru'
  const activeGame = (ru ? GAMES : englishGames)[activeIndex]

  return (
    <div className="h-full select-none">
      <div
        role="group"
        aria-label={ru ? 'Язык' : 'Language'}
        className={`language-switch fixed left-4 z-40 sm:top-5 sm:left-5 ${import.meta.env.DEV ? 'top-14' : 'top-4'}`}
      >
        {(['ru', 'en'] as const).map(code => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-label={code === 'ru' ? 'Русский' : 'English'}
            aria-pressed={language === code}
            onClick={() => changeLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      {/* Compass geometry, top-right oversized numeral + snapping COMMAND wheel */}
      <CompassOverlay
        activeNum={activeGame.num}
        activeIndex={activeIndex}
        accent={activeGame.accent}
      />

      {/* Main split stage: curved radial game list on left, active game centerpiece on right */}
      <main className="relative z-20 grid h-full w-full grid-cols-1 items-center md:grid-cols-12">
        <h1 className="sr-only">{ru ? studioTitle : englishStudioTitle}</h1>
        <div className="flex h-full items-center md:col-span-5 lg:col-span-5">
          <RadialMenu
            activeIndex={activeIndex}
            onHover={setActiveIndex}
            onSelect={openGamePage}
          />
        </div>

        <div className="hidden h-full items-center justify-center md:col-span-7 md:flex lg:col-span-7">
          <BeaverStage
            activeGame={activeGame}
            onOpen={openGamePage}
          />
        </div>
      </main>

      {/* Bottom-right angled parchment stat bars & keybind legend */}
      <div className="pointer-events-auto fixed right-0 bottom-4 z-30 flex flex-col items-end gap-2">
        <dl key={activeIndex} className="flex flex-col gap-2" style={{ color: activeGame.accent }}>
          <div className="stat-bar-cut distressed-bar">
            <dt>{ru ? 'Размер команды' : 'Team size'}</dt>
            <dd>
              <span aria-hidden="true">{'7#01\n2×93\n04/7\n50#4\n5010\nS0L0'}</span>
              {ru ? 'СОЛО' : 'SOLO'}
            </dd>
          </div>
          <div className="stat-bar-cut distressed-bar">
            <dt>{ru ? 'Амбиции' : 'Ambition'}</dt>
            <dd className="stat-infinity">
              <span aria-hidden="true">{'0\n1\n2\n4\n8\n×'}</span>
              ∞
            </dd>
          </div>
        </dl>

        <div className="mt-1 mr-4 flex items-center gap-3 rounded-sm bg-[var(--ink)]/85 px-3 py-1 text-[0.6875rem] text-[var(--parchment)] backdrop-blur-sm">
          <button
            type="button"
            onClick={() => openGamePage(activeGame)}
            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--amber)]"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--parchment)] text-[0.5625rem] font-black text-[var(--ink)]">
              ↵
            </span>
            {ru ? 'Выбрать' : 'Select'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
