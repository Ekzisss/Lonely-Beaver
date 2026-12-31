import { gamePath, type GameEntry } from './data/menuData.ts'

export const studioTitle = 'Lonely Beaver — независимая студия мобильных игр'
export const studioDescription = 'Игры студии Lonely Beaver для Android. Узнайте, как играть в Tap Forge, посмотрите скриншоты и скачайте игру в Google Play или RuStore.'

export const englishStudioTitle = 'Lonely Beaver — Independent mobile game studio'

export function Seo({ game, origin, language = 'ru' }: { language?: 'ru' | 'en'; game: GameEntry | null; origin: string }) {
  const en = language === 'en'
  const title = en
    ? game ? `${game.label} — Blacksmith simulator for Android | Lonely Beaver` : englishStudioTitle
    : game ? `${game.label} — симулятор кузнеца для Android | Lonely Beaver` : studioTitle
  const description = game?.summary ?? (en
    ? 'Explore Android games by Lonely Beaver. Discover Tap Forge, see screenshots and download the game from Google Play or RuStore.'
    : studioDescription)
  const url = origin && origin + (game ? gamePath(game) : '/')
  const imagePath = game?.cover ?? '/assets/og-cover.png'
  const image = origin + imagePath
  const imageWidth = game?.cover ? game.coverWidth : 1200
  const imageHeight = game?.cover ? game.coverHeight : 630
  const imageType = imagePath.endsWith('.webp')
    ? 'image/webp'
    : imagePath.endsWith('.jpg') || imagePath.endsWith('.jpeg')
      ? 'image/jpeg'
      : 'image/png'
  const themeColor = game?.accent ?? '#E86F2C'
  const studio = { '@type': 'Organization', name: 'Lonely Beaver', url: origin || undefined }
  const schema = game ? {
    '@type': 'VideoGame', name: game.label, author: studio, genre: game.genres,
    gamePlatform: game.platform, sameAs: [game.website, game.storeUrl, game.ruStoreUrl],
  } : { '@type': 'WebSite', name: studio.name, publisher: studio }

  return (
    <>
      <title data-seo="">{title}</title>
      <meta data-seo="" name="description" content={description} />
      <meta data-seo="" name="theme-color" content={themeColor} />
      {url && <link data-seo="" rel="canonical" href={url} />}
      <meta data-seo="" property="og:type" content="website" />
      <meta data-seo="" property="og:locale" content={en ? 'en_US' : 'ru_RU'} />
      <meta data-seo="" property="og:locale:alternate" content={en ? 'ru_RU' : 'en_US'} />
      <meta data-seo="" property="og:site_name" content="Lonely Beaver" />
      <meta data-seo="" property="og:title" content={title} />
      <meta data-seo="" property="og:description" content={description} />
      {url && <meta data-seo="" property="og:url" content={url} />}
      <meta data-seo="" property="og:image" content={image} />
      <meta data-seo="" property="og:image:type" content={imageType} />
      {imageWidth && <meta data-seo="" property="og:image:width" content={String(imageWidth)} />}
      {imageHeight && <meta data-seo="" property="og:image:height" content={String(imageHeight)} />}
      <meta data-seo="" property="og:image:alt" content={title} />
      <meta data-seo="" name="twitter:card" content="summary_large_image" />
      <meta data-seo="" name="twitter:title" content={title} />
      <meta data-seo="" name="twitter:description" content={description} />
      <meta data-seo="" name="twitter:image" content={image} />
      <meta data-seo="" name="twitter:image:alt" content={title} />
      <script data-seo="" type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...schema, description, image, url: url || undefined }).replaceAll('<', '\\u003c'),
      }} />
    </>
  )
}
