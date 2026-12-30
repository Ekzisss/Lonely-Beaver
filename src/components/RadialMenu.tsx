import { useLanguage } from '../language'
import { GAMES, englishGames, gamePath, type GameEntry } from '../data/menuData'
import { MetaphorWord } from './MetaphorWord'
import { PaintSplash } from './PaintSplash'

interface RadialMenuProps {
  activeIndex: number
  onHover: (index: number) => void
  onSelect: (game: GameEntry) => void
}

function getArcPose(index: number, count: number) {
  if (count === 2) {
    return index === 0
      ? { top: '18%', x: 'min(12vw, 14rem)', angle: 14, scale: 1 }
      : { top: '42%', x: 'min(8vw, 9.5rem)', angle: 2, scale: 1 }
  }

  const t = count <= 1 ? 0 : (index / (count - 1)) * 2 - 1

  const halfSpan = count <= 1 ? 0 : Math.min(39, (count - 1) * 11.5)
  const top = 50 + t * halfSpan

  const curveDepth = count <= 1 ? 0 : Math.min(44, (count - 1) * 9)
  const x = 14 + t * t * curveDepth

  const maxAngle = count <= 1 ? 0 : Math.min(22, (count - 1) * 6.5)
  const angle = -t * maxAngle

  const scale = count <= 3 ? 1 : 1 - Math.max(0, t) * 0.12

  return { top: `${top}%`, x: `${x}px`, angle, scale }
}

export function RadialMenu({
  activeIndex,
  onHover,
  onSelect,
}: RadialMenuProps) {
  const ru = useLanguage() === 'ru'
  const count = GAMES.length

  return (
    <nav
      aria-label={ru ? 'Игры Lonely Beaver' : 'Lonely Beaver games'}
      className="relative z-20 h-full w-full max-w-[42.5rem]"
    >
      <ul className="relative h-full w-full">
        {(ru ? GAMES : englishGames).map((game, idx) => {
          const isActive = idx === activeIndex
          const pos = getArcPose(idx, count)

          return (
            <li
              key={game.id}
              className={`absolute left-0 ${count === 2 ? 'max-md:mt-[14vh] min-[1600px]:last:mt-[5vh]' : ''}`}
              style={{
                top: pos.top,
                transform: `translate(${pos.x}, -50%) rotate(${pos.angle}deg) scale(${
                  isActive ? pos.scale * 1.04 : pos.scale
                })`,
                transformOrigin: 'left center',
                zIndex: isActive ? 5 : 10 + (count - idx),
                transition: 'transform 200ms cubic-bezier(0.18, 1.15, 0.32, 1)',
              }}
            >
              <a
                href={gamePath(game)}
                onMouseEnter={() => onHover(idx)}
                onFocus={() => onHover(idx)}
                onClick={event => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  onSelect(game)
                }}
                className="group relative inline-flex cursor-pointer flex-col items-start text-left focus:outline-none"
              >
                {/* Authentic multi-tone watercolor brushwork with darker pooled edges & random blotches */}
                {isActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-36 -bottom-16 -left-36 md:-top-24 md:-right-[clamp(13rem,22vw,25rem)] md:-left-[min(18vw,19rem)] -z-10"
                  >
                    <PaintSplash
                      accent={game.accent}
                      secondaryAccent={game.secondaryAccent}
                      darkAccent={game.darkAccent}
                      activeKey={game.id}
                    />
                  </div>
                )}

                <MetaphorWord text={game.label} isActive={isActive} slab={idx % 2 === 0} />

                {isActive && (
                  <span className="ribbon-cut pointer-events-none mt-1 mr-1 ml-auto bg-[var(--ink)] px-3.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-[var(--parchment)] shadow-lg sm:text-xs">
                    {game.subtitle}
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
