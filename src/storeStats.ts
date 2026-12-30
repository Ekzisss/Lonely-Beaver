import { useEffect, useState } from 'react'

export interface StoreEntryStats {
  available: boolean
  downloads?: number | null
  downloadsText?: string | null
  ratings?: number | null
  reviews?: number | null
  rating?: number | null
}

export interface GameStoreStats {
  available: boolean
  downloads: number | null
  reviews: number | null
  rating: number | null
  stores: {
    googlePlay: StoreEntryStats
    ruStore: StoreEntryStats
  }
}

interface StatsResponse {
  updatedAt: string
  games: Record<string, GameStoreStats>
}

const STATS_API_URL = (import.meta.env.VITE_STATS_API_URL ?? '').trim() || '/store-stats.json'

let cachedStats: StatsResponse | null = null
let inflight: Promise<StatsResponse | null> | null = null

function fetchAllStats(): Promise<StatsResponse | null> {
  if (!STATS_API_URL) return Promise.resolve(null)
  if (cachedStats) return Promise.resolve(cachedStats)
  if (inflight) return inflight

  inflight = fetch(STATS_API_URL, { headers: { Accept: 'application/json' } })
    .then(res => (res.ok ? (res.json() as Promise<StatsResponse>) : null))
    .then(data => {
      if (data?.games) cachedStats = data
      return cachedStats
    })
    .catch(() => null)
    .finally(() => {
      inflight = null
    })

  return inflight
}

export function useGameStats(gameId: string): GameStoreStats | null {
  const [stats, setStats] = useState<GameStoreStats | null>(
    () => cachedStats?.games?.[gameId] ?? null
  )

  useEffect(() => {
    let active = true
    fetchAllStats().then(data => {
      if (active) setStats(data?.games?.[gameId] ?? null)
    })
    return () => {
      active = false
    }
  }, [gameId])

  return stats
}

export function formatStatNumber(value: number, language: 'ru' | 'en'): string {
  if (value < 1000) return String(value)
  return `${new Intl.NumberFormat(language, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)}+`
}
