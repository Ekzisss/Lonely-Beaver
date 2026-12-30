import { useLanguage } from '../language'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MetaphorCanvas } from './MetaphorCanvas'

const variants = [
  'Сухая кисть', 'Акварель', 'Широкий мазок', 'Гравюра', 'Брызги туши',
  'Мокрая кисть', 'Горный туман', 'Два мазка', 'Прилив', 'Волна',
]
const englishVariants = [
  'Dry brush', 'Watercolor', 'Broad stroke', 'Engraving', 'Ink splatter',
  'Wet brush', 'Mountain mist', 'Two strokes', 'Tide', 'Wave',
]
const storageKey = 'lonely-beaver.eclipse'

interface BackgroundPickerProps {
  accentHex: string
  detail: boolean
  defaultVariant: number
}

function savedVariant(defaultVariant: number) {
  try {
    const saved = Number(localStorage.getItem(`${storageKey}.${defaultVariant}`))
    if (variants[saved - 1]) return saved
  } catch {
    return defaultVariant
  }
  return defaultVariant
}

export function BackgroundPicker({ accentHex, detail, defaultVariant }: BackgroundPickerProps) {
  const ru = useLanguage() === 'ru'
  const [overrides, setOverrides] = useState<Record<number, number>>(() => {
    const linked = Number(new URLSearchParams(window.location.search).get('eclipse'))
    return { [defaultVariant]: variants[linked - 1] ? linked : savedVariant(defaultVariant) }
  })
  const variant = overrides[defaultVariant] ?? savedVariant(defaultVariant)

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const next = event.key === '0' ? 10 : Number(event.key)
      if (variants[next - 1]) setOverrides(prev => ({ ...prev, [defaultVariant]: next }))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [defaultVariant])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('eclipse')) {
      url.searchParams.set('eclipse', String(variant))
      window.history.replaceState(window.history.state, '', url)
    }
    try {
      localStorage.setItem(`${storageKey}.${defaultVariant}`, String(variant))
    } catch {
      return
    }
  }, [defaultVariant, variant])

  function move(delta: number) {
    const next = (variant - 1 + delta + variants.length) % variants.length + 1
    setOverrides(prev => ({ ...prev, [defaultVariant]: next }))
  }

  return (
    <>
      <MetaphorCanvas accentHex={accentHex} variant={variant} detail={detail} />
      <div
        role="group"
        aria-label={ru ? 'Выбор фона' : 'Background'}
        onKeyDown={event => { if (event.key === 'Enter') event.stopPropagation() }}
        className={`fixed left-3 z-50 flex items-center bg-[#090706ed] text-[var(--parchment)] shadow-lg sm:bottom-4 sm:left-5 sm:top-auto ${detail ? 'bottom-2' : 'top-2'}`}
      >
        <button className="grid size-10 cursor-pointer place-items-center hover:text-amber-400" aria-label={ru ? 'Предыдущий фон' : 'Previous background'} onClick={() => move(-1)}>
          <ChevronLeft size="1.25rem" />
        </button>
        <span aria-live="polite" className="w-40 text-center text-xs font-bold">
          <span className="mr-2" style={{ color: accentHex }}>{ru ? 'Фон' : 'Background'} {variant}</span>{(ru ? variants : englishVariants)[variant - 1]}
        </span>
        <button className="grid size-10 cursor-pointer place-items-center hover:text-amber-400" aria-label={ru ? 'Следующий фон' : 'Next background'} onClick={() => move(1)}>
          <ChevronRight size="1.25rem" />
        </button>
      </div>
    </>
  )
}
