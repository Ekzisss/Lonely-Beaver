import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { GAMES, gamePath, type GameEntry } from './src/data/menuData.ts'
import { Seo, studioDescription, studioTitle } from './src/Seo.tsx'

const releases = GAMES.filter(game => game.status === 'RELEASE')

function content(game: GameEntry | null) {
  return renderToStaticMarkup(h('main', { className: 'static-page' },
    h('h1', null, game?.label ?? studioTitle),
    h('p', null, game?.summary ?? studioDescription),
    game ? [
      h('a', { key: 'play', href: game.storeUrl }, 'Google Play'),
      h('a', { key: 'ru', href: game.ruStoreUrl }, 'RuStore'),
      h('a', { key: 'home', href: '/' }, 'Все игры Lonely Beaver'),
    ] : releases.map(item => h('a', { key: item.id, href: gamePath(item) }, item.label)),
  ))
}

function staticPages(origin: string): Plugin {
  return {
    name: 'static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('Missing index.html')
      const template = String(index.source)
      const page = (game: GameEntry | null) => template
        .replace('</head>', () => renderToStaticMarkup(h(Seo, { game, origin })) + '</head>')
        .replace('<div id="root"></div>', () => `<div id="root">${content(game)}</div>`)
      index.source = page(null)
      for (const game of releases) {
        this.emitFile({ type: 'asset', fileName: gamePath(game).slice(1) + 'index.html', source: page(game) })
      }
      let robots = 'User-agent: *\nAllow: /\n'
      if (origin) {
        const urls = ['/', ...releases.map(gamePath)].map(path => `  <url><loc>${origin}${path}</loc></url>`)
        const source = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source })
        robots += `Sitemap: ${origin}/sitemap.xml\n`
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
    },
  }
}

export default defineConfig(({ mode }) => {
  const site = loadEnv(mode, process.cwd()).VITE_SITE_URL
  return { plugins: [react(), tailwindcss(), staticPages(site ? new URL(site).origin : '')] }
})
