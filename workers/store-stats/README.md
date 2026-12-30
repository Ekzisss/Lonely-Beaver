# Lonely Beaver Store Stats Worker

Cloudflare Worker with a Cron Trigger (`0 */3 * * *`) that fetches per-game downloads, ratings, and review counts from Google Play and RuStore, caches them in Cloudflare KV, and serves JSON for the Lonely Beaver website.

## Setup & Deploy

```bash
cd workers/store-stats
pnpm install
pnpm exec wrangler login
pnpm exec wrangler kv namespace create STATS_KV
```

1. Put the returned KV `id` into `workers/store-stats/wrangler.toml`.
2. Add or edit games in `workers/store-stats/src/games.js`.
3. Deploy:

```bash
pnpm run deploy
```

4. Set `VITE_STATS_API_URL=https://lonely-beaver-stats.<subdomain>.workers.dev` in the site's `.env` / build environment and rebuild.
