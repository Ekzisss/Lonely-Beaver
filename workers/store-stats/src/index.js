import { GAMES } from "./games.js";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export function parseRuStoreDownloadsText(text) {
  if (!text || typeof text !== "string") return null;
  const cleaned = text.replace(/\u00a0/g, " ").replace(/\+/g, "").trim().toLowerCase();
  if (/^(до|менее|<)\s*/i.test(cleaned)) return null;

  const match = cleaned.match(/([\d.,]+)\s*(тыс\.?|млн\.?|млрд\.?|k|m|b)?/i);
  if (!match) return null;
  const num = Number(match[1].replace(",", "."));
  if (!Number.isFinite(num)) return null;
  const unit = (match[2] || "").replace(".", "");
  const multipliers = {
    тыс: 1_000,
    k: 1_000,
    млн: 1_000_000,
    m: 1_000_000,
    млрд: 1_000_000_000,
    b: 1_000_000_000,
  };
  return Math.round(num * (multipliers[unit] || 1));
}

export async function fetchGooglePlay(packageId) {
  if (!packageId) return { available: false };
  const url = `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageId)}&hl=en&gl=us`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return { available: false, status: res.status };

  const html = await res.text();
  let downloads = null;
  let downloadsText = null;
  let ratings = null;
  let reviews = null;
  let rating = null;

  const ds5Match = html.match(
    /AF_initDataCallback\(\{key:\s*'ds:5'[\s\S]*?data:([\s\S]*?),\s*sideChannel:/
  );
  if (ds5Match) {
    try {
      const data = JSON.parse(ds5Match[1]);
      const app = data?.[1]?.[2];
      if (Array.isArray(app)) {
        const installsInfo = app[13];
        if (Array.isArray(installsInfo)) {
          downloadsText = installsInfo[3] || installsInfo[0] || null;
          downloads =
            typeof installsInfo[2] === "number"
              ? installsInfo[2]
              : typeof installsInfo[1] === "number"
                ? installsInfo[1]
                : null;
        }
        const ratingInfo = app[51];
        if (Array.isArray(ratingInfo)) {
          rating =
            typeof ratingInfo[0]?.[1] === "number"
              ? Math.round(ratingInfo[0][1] * 100) / 100
              : null;
          ratings = typeof ratingInfo[2]?.[1] === "number" ? ratingInfo[2][1] : null;
          reviews = typeof ratingInfo[3]?.[1] === "number" ? ratingInfo[3][1] : null;
        }
      }
    } catch {
      // Fall through to JSON-LD fallback
    }
  }

  if (rating === null || ratings === null) {
    const ldMatch = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
    if (ldMatch) {
      try {
        const ld = JSON.parse(ldMatch[1]);
        const agg = ld?.aggregateRating;
        if (agg) {
          if (rating === null && agg.ratingValue != null) {
            rating = Math.round(Number(agg.ratingValue) * 100) / 100;
          }
          if (ratings === null && agg.ratingCount != null) {
            ratings = Number(agg.ratingCount);
          }
        }
      } catch {
        // Ignore JSON-LD parse errors
      }
    }
  }

  return {
    available: true,
    downloads,
    downloadsText,
    ratings,
    reviews: reviews ?? ratings,
    rating,
  };
}

export async function fetchRuStore(packageId) {
  if (!packageId) return { available: false };
  const url = `https://www.rustore.ru/catalog/app/${encodeURIComponent(packageId)}`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return { available: false, status: res.status };

  const html = await res.text();
  let downloads = null;
  let downloadsText = null;
  let ratings = null;
  let rating = null;

  const ldMatch = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  if (ldMatch) {
    try {
      const ld = JSON.parse(ldMatch[1]);
      const graph = Array.isArray(ld?.["@graph"]) ? ld["@graph"] : [ld];
      const appNode = graph.find((node) => node?.["@type"] === "SoftwareApplication");
      const agg = appNode?.aggregateRating;
      if (agg) {
        if (agg.ratingValue != null) rating = Math.round(Number(agg.ratingValue) * 100) / 100;
        if (agg.ratingCount != null) ratings = Number(agg.ratingCount);
      }
    } catch {
      // Ignore JSON-LD parse errors
    }
  }

  const dlTextMatch =
    html.match(/\\?"roundedDownloadsText\\?":\s*\\?"([^"\\]+)\\?"/) ||
    html.match(/\\?"downloads\\?":\s*\\?"([^"\\]+)\\?"/);
  if (dlTextMatch) {
    downloadsText = dlTextMatch[1].replace(/\u00a0/g, " ").trim();
    downloads = parseRuStoreDownloadsText(downloadsText);
  } else {
    const dlNumMatch = html.match(/\\?"downloads\\?":\s*(\d+)/);
    if (dlNumMatch) {
      downloads = Number(dlNumMatch[1]);
      downloadsText = String(downloads);
    }
  }

  return {
    available: true,
    downloads,
    downloadsText,
    ratings,
    reviews: ratings,
    rating,
  };
}

function combineGameStats(googlePlay, ruStore) {
  const gpDl = typeof googlePlay.downloads === "number" ? googlePlay.downloads : 0;
  const rsDl = typeof ruStore.downloads === "number" ? ruStore.downloads : 0;
  const downloads = gpDl + rsDl;

  const gpRev = typeof googlePlay.ratings === "number" ? googlePlay.ratings : 0;
  const rsRev = typeof ruStore.ratings === "number" ? ruStore.ratings : 0;
  const reviews = gpRev + rsRev;

  let weightedSum = 0;
  let weightTotal = 0;
  for (const store of [googlePlay, ruStore]) {
    if (typeof store.rating === "number" && store.rating > 0) {
      const weight = typeof store.ratings === "number" && store.ratings > 0 ? store.ratings : 1;
      weightedSum += store.rating * weight;
      weightTotal += weight;
    }
  }
  const rating = weightTotal > 0 ? Math.round((weightedSum / weightTotal) * 10) / 10 : null;

  return {
    available: Boolean(googlePlay.available || ruStore.available),
    downloads: downloads > 0 ? downloads : null,
    reviews: reviews > 0 ? reviews : null,
    rating,
    stores: {
      googlePlay,
      ruStore,
    },
  };
}

export async function collectGameStats(game) {
  const [gpResult, rsResult] = await Promise.allSettled([
    fetchGooglePlay(game.googlePlayId),
    fetchRuStore(game.ruStoreId),
  ]);

  const googlePlay =
    gpResult.status === "fulfilled"
      ? gpResult.value
      : { available: false, error: String(gpResult.reason) };
  const ruStore =
    rsResult.status === "fulfilled"
      ? rsResult.value
      : { available: false, error: String(rsResult.reason) };

  return combineGameStats(googlePlay, ruStore);
}

export async function collectAllStats(games = GAMES) {
  const entries = await Promise.all(
    games.map(async (game) => [game.id, await collectGameStats(game)])
  );
  return {
    updatedAt: new Date().toISOString(),
    games: Object.fromEntries(entries),
  };
}

function corsHeaders(env) {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      collectAllStats().then((payload) =>
        env.STATS_KV.put("stats", JSON.stringify(payload))
      )
    );
  },

  async fetch(request, env, ctx) {
    const headers = corsHeaders(env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405, headers });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    let raw = await env.STATS_KV.get("stats");
    if (!raw) {
      const payload = await collectAllStats();
      raw = JSON.stringify(payload);
      ctx.waitUntil(env.STATS_KV.put("stats", raw));
    }

    const jsonHeaders = {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    };

    if (path === "/" || path === "/stats") {
      return new Response(raw, { status: 200, headers: jsonHeaders });
    }

    const gameMatch = path.match(/^\/stats\/([^/]+)$/);
    if (gameMatch) {
      const parsed = JSON.parse(raw);
      const game = parsed?.games?.[gameMatch[1]];
      if (!game) {
        return new Response(JSON.stringify({ error: "Game not found" }), {
          status: 404,
          headers: jsonHeaders,
        });
      }
      return new Response(
        JSON.stringify({ updatedAt: parsed.updatedAt, id: gameMatch[1], ...game }),
        { status: 200, headers: jsonHeaders }
      );
    }

    return new Response("Not Found", { status: 404, headers });
  },
};
