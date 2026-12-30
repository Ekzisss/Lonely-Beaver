import { useLanguage } from '../language'
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Globe, MessageSquare, Play, Star, Store } from 'lucide-react'
import type { GameEntry } from '../data/menuData'
import { formatStatNumber, useGameStats } from '../storeStats'
import { MetaphorWord } from './MetaphorWord'
import { PaintSplash } from './PaintSplash'
import './TapForgePage.css'

export function TapForgePage({ game, onBack }: { game: GameEntry; onBack: () => void }) {
  const ru = useLanguage() === 'ru'
  const chapters = game.chapters ?? []
  const stats = useGameStats(game.id)
  const [index, setIndex] = useState(0)
  const reducedMotion = useReducedMotion()
  const reveal = {
    initial: reducedMotion ? false as const : { opacity: 0, x: 16 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.24 },
  }
  const safeIndex = chapters.length > 0 ? index % chapters.length : 0
  const shot = game.screenshots?.[safeIndex]
  const feature = chapters[safeIndex] ? game.highlights[chapters[safeIndex].highlight] : game.highlights[0]
  const links = [
    { label: 'Google Play', href: game.storeUrl, Icon: Play },
    { label: 'RuStore', href: game.ruStoreUrl, Icon: Store },
    { label: ru ? 'Сайт игры' : 'Game website', href: game.website, Icon: Globe },
  ].filter((link): link is { label: string; href: string; Icon: typeof Play } => Boolean(link.href))

  const themeVars = {
    '--game-accent': game.accent,
    '--game-accent-2': game.secondaryAccent,
    '--game-accent-dark': game.darkAccent,
  } as CSSProperties

  const downloadsDisplay =
    stats?.downloads != null
      ? formatStatNumber(stats.downloads, ru ? 'ru' : 'en')
      : stats?.stores.googlePlay.downloadsText || stats?.stores.ruStore.downloadsText || null
  const reviewsDisplay =
    stats?.reviews != null ? formatStatNumber(stats.reviews, ru ? 'ru' : 'en') : null
  const ratingDisplay = stats?.rating != null ? stats.rating.toFixed(1) : null
  const hasStats = Boolean(stats?.available && (downloadsDisplay || reviewsDisplay || ratingDisplay))
  const storeBreakdown = stats
    ? [
        stats.stores.googlePlay.available &&
          `Google Play: ${stats.stores.googlePlay.downloads ?? stats.stores.googlePlay.downloadsText ?? '—'}`,
        stats.stores.ruStore.available &&
          `RuStore: ${stats.stores.ruStore.downloads ?? stats.stores.ruStore.downloadsText ?? '—'}`,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined

  const move = useCallback((delta: number) => {
    if (chapters.length === 0) return
    setIndex(i => (i + delta + chapters.length) % chapters.length)
  }, [chapters.length])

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
  }, [onBack, move])

  return (
    <main className="forge" style={themeVars}>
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
          <h1 className={game.label.length > 11 ? 'forge-title-long' : undefined}>
            <span className="forge-paint" aria-hidden="true">
              <PaintSplash {...game} activeKey={game.id} />
            </span>
            <MetaphorWord text={game.label} isActive slab />
            <small className="ribbon-cut">{game.subtitle}</small>
          </h1>
          <p>{game.pitch ?? game.summary}</p>
          <div className="forge-genres">
            <strong>{ru ? 'Жанры' : 'Genres'}</strong>
            <ul>{game.genres?.map(genre => <li key={genre}>{genre}</li>)}</ul>
          </div>
          {hasStats && (
            <div
              className="forge-stats"
              aria-label={ru ? 'Статистика в сторах' : 'Store statistics'}
              title={storeBreakdown || undefined}
            >
              <strong>{ru ? 'Сторы' : 'Stores'}</strong>
              <ul>
                {downloadsDisplay && (
                  <li>
                    <Download size="0.9375rem" aria-hidden="true" />
                    <span>{downloadsDisplay}</span>
                    <em>{ru ? 'скачиваний' : 'downloads'}</em>
                  </li>
                )}
                {reviewsDisplay && (
                  <li>
                    <MessageSquare size="0.9375rem" aria-hidden="true" />
                    <span>{reviewsDisplay}</span>
                    <em>{ru ? 'отзывов' : 'reviews'}</em>
                  </li>
                )}
                {ratingDisplay && (
                  <li>
                    <Star size="0.9375rem" aria-hidden="true" />
                    <span>{ratingDisplay}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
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
              {chapters.map(({ label }, i) => (
                <button key={label} aria-pressed={i === safeIndex} onClick={() => setIndex(i)}>
                  <span>0{i + 1}</span> {label}
                  {game.screenshots?.[i] && <img src={game.screenshots[i].src} alt="" decoding="async" />}
                </button>
              ))}
            </nav>
          </div>
          {feature && (
            <div className="forge-copy" aria-live="polite">
              <motion.div key={safeIndex} {...reveal}>
                <h2>{feature.title}</h2>
                <p>{feature.description}</p>
              </motion.div>
            </div>
          )}
        </section>
        <figure>
          <span className="forge-count" aria-hidden="true">{safeIndex + 1}</span>
          {shot && <motion.img key={shot.src} {...reveal} src={shot.src} alt={shot.caption} decoding="async" fetchPriority="high" />}
          <figcaption>
            <button aria-label={ru ? 'Предыдущий скриншот' : 'Previous screenshot'} onClick={() => move(-1)}><ArrowLeft /></button>
            <span>0{safeIndex + 1} / 0{chapters.length}</span>
            <button aria-label={ru ? 'Следующий скриншот' : 'Next screenshot'} onClick={() => move(1)}><ArrowRight /></button>
          </figcaption>
        </figure>
      </div>
    </main>
  )
}
