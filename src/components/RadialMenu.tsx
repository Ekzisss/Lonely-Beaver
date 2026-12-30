import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { GAMES, type GameEntry } from '../data/menuData'
import { MetaphorWord } from './MetaphorWord'
import { PaintSplash } from './PaintSplash'

interface RadialMenuProps {
  activeIndex: number
  onHover: (index: number) => void
  onSelect: (game: GameEntry) => void
  exiting?: boolean
}

function getArcPose(index: number, count: number) {
  const t = count <= 1 ? 0 : (index / (count - 1)) * 2 - 1

  const halfSpan = count <= 1 ? 0 : Math.min(39, (count - 1) * 11.5)
  const top = 50 + t * halfSpan

  const curveDepth = count <= 1 ? 0 : Math.min(44, (count - 1) * 9)
  const x = 14 + t * t * curveDepth

  const maxAngle = count <= 1 ? 0 : Math.min(22, (count - 1) * 6.5)
  const angle = -t * maxAngle

  const scale = count <= 3 ? 1 : 1 - Math.max(0, t) * 0.12

  return { top, x, angle, scale }
}

export function RadialMenu({
  activeIndex,
  onHover,
  onSelect,
  exiting = false,
}: RadialMenuProps) {
  const splashWrapRef = useRef<HTMLDivElement>(null)
  const count = GAMES.length

  useEffect(() => {
    if (!splashWrapRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.fromTo(
      splashWrapRef.current,
      { scaleX: 0.45, scaleY: 0.82, x: -70, opacity: 0.75 },
      {
        scaleX: 1,
        scaleY: 1,
        x: 0,
        opacity: 1,
        duration: 0.24,
        ease: 'power3.out',
        transformOrigin: 'left center',
      }
    )
  }, [activeIndex])

  const isCompactList = count <= 4

  return (
    <nav
      aria-label="Игры Lonely Beaver"
      className={`relative z-20 h-full w-full max-w-[680px] transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <ul className="relative h-full w-full">
        {GAMES.map((game, idx) => {
          const isActive = idx === activeIndex
          const pos = getArcPose(idx, count)

          return (
            <li
              key={game.id}
              className="absolute left-0"
              style={{
                top: `${pos.top}%`,
                transform: `translate(${pos.x + (isActive ? 14 : 0)}px, -50%) rotate(${pos.angle}deg) scale(${
                  isActive ? pos.scale * 1.1 : pos.scale
                })`,
                transformOrigin: 'left center',
                zIndex: isActive ? 35 : 10 + (count - idx),
                transition: 'transform 200ms cubic-bezier(0.18, 1.15, 0.32, 1)',
              }}
            >
              <button
                type="button"
                onMouseEnter={() => onHover(idx)}
                onFocus={() => onHover(idx)}
                onClick={() => onSelect(game)}
                className="group relative inline-flex cursor-pointer flex-col items-start text-left focus:outline-none"
              >
                {/* Authentic multi-tone watercolor brushwork with darker pooled edges & random blotches */}
                {isActive && (
                  <div
                    ref={splashWrapRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-36 -bottom-16 -left-36 -z-10"
                  >
                    <PaintSplash
                      accent={game.accent}
                      secondaryAccent={game.secondaryAccent}
                      darkAccent={game.darkAccent}
                      activeKey={game.id}
                    />
                  </div>
                )}

                <MetaphorWord text={game.label} isActive={isActive} compact={isCompactList} />

                {isActive && (
                  <span className="ribbon-cut pointer-events-none mt-1.5 ml-auto -mr-3 bg-[var(--ink)] px-3.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--parchment)] shadow-lg sm:text-xs">
                    {game.subtitle}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
