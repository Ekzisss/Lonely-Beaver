interface MetaphorWordProps {
  text: string
  isActive: boolean
  slab: boolean
}

export function MetaphorWord({ text, isActive, slab }: MetaphorWordProps) {
  const letters = Array.from(text)
  const isLong = letters.length > 11

  return (
    <span
      className={`menu-word inline-flex h-[0.86em] items-center leading-none whitespace-nowrap select-none transition-colors duration-150 ${slab ? 'menu-word-slab' : ''} ${isLong ? 'menu-word-long' : ''} ${isActive ? 'text-black' : 'text-white'}`}
    >
      <span className="sr-only">{text}</span>
      {letters.map((char, index) => {
        if (char === ' ') return <span key={index} className="w-[0.18em]" />

        const depth = index / Math.max(1, letters.length - 1)
        const initial = index === 0
        const pair = text.slice(index - 1, index + 1)
        const spacing = pair === 'TA' ? '-0.21em' : '-0.085em'
        const size = initial
          ? 1.75
          : isLong
            ? 1.24 - Math.pow(depth, 0.82) * 0.72
            : 1.24 - depth * 0.52
        return (
          <span
            key={index}
            aria-hidden="true"
            style={{
              fontSize: `${size}em`,
              marginLeft: initial || letters[index - 1] === ' ' ? 0 : spacing,
              transform: slab ? 'skewX(10deg) scaleY(1.3)' : 'scaleY(1.14)',
            }}
          >
            {char}
          </span>
        )
      })}
    </span>
  )
}
