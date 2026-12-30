import { useLanguage } from '../language'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, Play, Store } from 'lucide-react'
import type { GameEntry } from '../data/menuData'
import { MetaphorWord } from './MetaphorWord'
import { PaintSplash } from './PaintSplash'
import './TapForgePage.css'

const chapters = [
  { label: 'Кузница', en: 'Forge', highlight: 1 },
  { label: 'Башня', en: 'Tower', highlight: 2 },
  { label: 'Шахта', en: 'Mine', highlight: 0 },
]

export function TapForgePage({ game, onBack }: { game: GameEntry; onBack: () => void }) {
  const ru = useLanguage() === 'ru'
  const [index, setIndex] = useState(0)
  const reducedMotion = useReducedMotion()
  const reveal = {
    initial: reducedMotion ? false as const : { opacity: 0, x: 16 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.24 },
  }
  const shot = game.screenshots?.[index]
  const feature = game.highlights[chapters[index].highlight]
  const links = [
    { label: 'Google Play', href: game.storeUrl, Icon: Play },
    { label: 'RuStore', href: game.ruStoreUrl, Icon: Store },
    { label: ru ? 'Сайт игры' : 'Game website', href: game.website, Icon: Globe },
  ]

  function move(delta: number) {
    setIndex(i => (i + delta + chapters.length) % chapters.length)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault()
        onBack()
      }
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  return (
    <main className="forge">
      <header>
        <a className="ribbon-cut" href="/" onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onBack()
        }}><ArrowLeft size="1.125rem" /> {ru ? 'Все игры' : 'All games'}</a>
        <span className="studio-wordmark">
          <img src="/assets/lonely-beaver-wordmark.png" alt="Lonely Beaver" />
        </span>
      </header>
      <div className="forge-layout">
        <section className="forge-story">
          <h1>
            <span className="forge-paint" aria-hidden="true">
              <PaintSplash {...game} activeKey={game.id} />
            </span>
            <MetaphorWord text={game.label} isActive slab />
            <small className="ribbon-cut">{game.subtitle}</small>
          </h1>
          <p>{ru ? 'Добывай руду, куй оружие в ритм ударов и штурмуй башню в пиксельном симуляторе кузнеца.' : 'Mine ore, forge weapons to the beat and storm the tower in this pixel art blacksmith sim.'}</p>
          <div className="forge-genres">
            <strong>{ru ? 'Жанры' : 'Genres'}</strong>
            <ul>{game.genres?.map(genre => <li key={genre}>{genre}</li>)}</ul>
          </div>
          <div className="forge-menus">
            <nav aria-label={ru ? 'Ссылки на игру' : 'Game links'}>
              <h2>{ru ? 'Играть' : 'Play'}</h2>
              {links.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                  <Icon size="1.125rem" />{label}<ArrowUpRight size="1rem" />
                </a>
              ))}
            </nav>
            <nav aria-label={ru ? 'Игровые механики' : 'Game mechanics'}>
              <h2>{ru ? 'Геймплей' : 'Gameplay'}</h2>
              {chapters.map(({ label, en }, i) => (
                <button key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>
                  <span>0{i + 1}</span> {ru ? label : en}
                  <img src={game.screenshots?.[i].src} alt="" />
                </button>
              ))}
            </nav>
          </div>
          <div className="forge-copy" aria-live="polite">
            <motion.div key={index} {...reveal}>
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
            </motion.div>
          </div>
        </section>
        <figure>
          <span className="forge-count" aria-hidden="true">{index + 1}</span>
          {shot && <motion.img key={shot.src} {...reveal} src={shot.src} alt={shot.caption} />}
          <figcaption>
            <button aria-label={ru ? 'Предыдущий скриншот' : 'Previous screenshot'} onClick={() => move(-1)}><ArrowLeft /></button>
            <span>0{index + 1} / 03</span>
            <button aria-label={ru ? 'Следующий скриншот' : 'Next screenshot'} onClick={() => move(1)}><ArrowRight /></button>
          </figcaption>
        </figure>
      </div>
    </main>
  )
}
