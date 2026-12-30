interface MetaphorWordProps {
  text: string
  isActive: boolean
  compact: boolean
}

function getLetterJitter(char: string, index: number, isWordStart: boolean) {
  const code = char.charCodeAt(0) + index * 31
  const rotate = isWordStart
    ? ((code % 7) - 3) * 1.4
    : ((code % 9) - 4) * 0.9
  const translateY = isWordStart ? -2 : ((code % 5) - 2) * 1.6
  const scaleY = isWordStart ? 1.24 : 0.96 + (code % 3) * 0.04
  const scaleX = isWordStart ? 1.04 : 0.86
  return { rotate, translateY, scaleX, scaleY }
}

export function MetaphorWord({ text, isActive, compact }: MetaphorWordProps) {
  const words = text.split(' ')

  const sizeClass = isActive
    ? compact
      ? 'text-[2.7rem] text-[#050404] sm:text-[3.75rem] lg:text-[4.8rem]'
      : 'text-[2.35rem] text-[#050404] sm:text-[3.2rem] lg:text-[4rem]'
    : compact
      ? 'menu-word-shadow text-[2.45rem] text-[var(--parchment)] group-hover:text-white sm:text-[3.4rem] lg:text-[4.2rem]'
      : 'menu-word-shadow text-[2.1rem] text-[var(--parchment)] group-hover:text-white sm:text-[2.9rem] lg:text-[3.55rem]'

  return (
    <span
      className={`font-metaphor inline-flex items-baseline gap-3 leading-[0.86] font-black tracking-[-0.04em] whitespace-nowrap select-none transition-colors duration-150 sm:gap-4 ${sizeClass}`}
      style={{ fontVariationSettings: '"opsz" 144, "SOFT" 0, "WONK" 1' }}
    >
      {words.map((word, wordIdx) => (
        <span key={`${word}-${wordIdx}`} className="inline-flex items-baseline">
          {word.split('').map((char, charIdx) => {
            const isWordStart = charIdx === 0
            const j = getLetterJitter(char, wordIdx * 10 + charIdx, isWordStart)

            return (
              <span
                key={`${wordIdx}-${charIdx}`}
                className="inline-block"
                style={{
                  transform: `translateY(${j.translateY}px) rotate(${j.rotate}deg) scale(${j.scaleX}, ${j.scaleY})`,
                  transformOrigin: 'bottom center',
                  marginLeft: charIdx === 0 ? '0px' : '-0.06em',
                }}
              >
                {char}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
