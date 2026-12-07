import projects from '../src/data/games.json' with { type: 'json' }

const translatedIds = new Set(projects.map(game => game.appId))
const allowedImage = url => {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && (parsed.hostname.endsWith('.steamstatic.com') || parsed.hostname.endsWith('.steamcdn-a.akamaihd.net')) ? parsed.href : ''
  } catch { return '' }
}
const text = value => typeof value === 'string' ? value.slice(0, 250) : ''
const strings = values => Array.isArray(values) ? values.filter(value => typeof value === 'string').slice(0, 10).map(text) : []

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

async function steam(url) {
  let response
  try { response = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' } }) }
  catch { throw new ApiError(503, 'Steam сейчас недоступен. Попробуйте позже.') }
  if (!response.ok) throw new ApiError(503, 'Steam сейчас недоступен. Попробуйте позже.')
  try { return await response.json() }
  catch { throw new ApiError(503, 'Steam сейчас недоступен. Попробуйте позже.') }
}

async function cached(key, seconds, context, load) {
  const cacheKey = new Request(`https://ruversion-cache.invalid/${key}`)
  const hit = await caches.default.match(cacheKey)
  if (hit) return hit.json()
  const data = await load()
  context.waitUntil(caches.default.put(cacheKey, Response.json(data, { headers: { 'Cache-Control': `public, max-age=${seconds}` } })))
  return data
}

async function details(appId, context) {
  return cached(`app/${appId}`, 3600, context, async () => {
    const result = await steam(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=russian&cc=us`)
    const entry = result?.[appId]
    if (!entry?.success || !entry.data) throw new ApiError(404, 'Игра не найдена в Steam. Выберите другую.')
    const game = entry.data
    if (game.type !== 'game' || game.steam_appid !== appId) throw new ApiError(400, 'Выберите полную игру: дополнения, демоверсии и наборы не принимаются.')
    return {
      appId,
      name: text(game.name),
      image: allowedImage(game.header_image),
      genres: strings(game.genres?.map(genre => genre.description)),
      developers: strings(game.developers),
      publishers: strings(game.publishers),
      releaseDate: text(game.release_date?.date),
      steamUrl: `https://store.steampowered.com/app/${appId}/`,
    }
  })
}

async function submissionLimit(request, env, context) {
  if (!env.DB || !env.RATE_LIMIT_SALT) throw new ApiError(503, 'Приём предложений временно недоступен. Попробуйте позже.')
  const ip = request.headers.get('CF-Connecting-IP') || 'local'
  const now = Math.floor(Date.now() / 1000)
  const day = Math.floor(now / 86400)
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.RATE_LIMIT_SALT}:${day}:${ip}`))
  const key = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  const row = await env.DB.prepare('INSERT INTO suggestion_limits (key, attempts, expires_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET attempts = attempts + 1 RETURNING attempts')
    .bind(key, (day + 1) * 86400).first()
  context.waitUntil(env.DB.prepare('DELETE FROM suggestion_limits WHERE expires_at < ?').bind(now).run())
  if (row.attempts > 5) throw new ApiError(429, 'На сегодня достаточно предложений. Возвращайтесь завтра!')
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin')
    const allowedOrigins = (env.ALLOWED_ORIGINS || 'https://ruversion.ru,https://www.ruversion.ru').split(',').map(value => value.trim())
    const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' }
    if (origin && allowedOrigins.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin
      headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
      headers['Access-Control-Allow-Headers'] = 'Content-Type'
      headers['Access-Control-Max-Age'] = '86400'
    }
    const json = (data, status = 200) => Response.json(data, { status, headers })
    if (origin && !allowedOrigins.includes(origin)) return json({ error: 'Этот источник не разрешён.' }, 403)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    try {
      if (request.method === 'GET' && url.pathname === '/api/health') return json({ ok: true })
      if (request.method === 'GET' && url.pathname === '/api/steam/search') {
        const query = (url.searchParams.get('q') || '').trim()
        if (query.length < 2 || query.length > 80) throw new ApiError(400, 'Введите от 2 до 80 символов названия.')
        const items = await cached(`search/${encodeURIComponent(query.toLowerCase())}`, 900, context, async () => {
          const result = await steam(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=russian&cc=us`)
          if (!Array.isArray(result?.items)) throw new ApiError(503, 'Steam сейчас недоступен. Попробуйте позже.')
          return result.items.filter(item => item.type === 'app' && Number.isSafeInteger(item.id) && item.id > 0)
            .slice(0, 8).map(item => ({ appId: item.id, name: text(item.name), image: allowedImage(item.tiny_image) }))
        })
        return json({ items })
      }
      const match = /^\/api\/steam\/apps\/([1-9]\d{0,9})$/.exec(url.pathname)
      if (request.method === 'GET' && match) return json({ game: await details(Number(match[1]), context) })
      if (request.method === 'POST' && url.pathname === '/api/suggestions') {
        if (!origin || !allowedOrigins.includes(origin)) throw new ApiError(403, 'Откройте форму на сайте ruversion.ru.')
        if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) throw new ApiError(415, 'Неверный формат запроса.')
        if (Number(request.headers.get('Content-Length')) > 1024) throw new ApiError(413, 'Слишком большой запрос.')
        const bodyText = await request.text()
        if (bodyText.length > 1024) throw new ApiError(413, 'Слишком большой запрос.')
        let body
        try { body = JSON.parse(bodyText) } catch { throw new ApiError(400, 'Неверный формат запроса.') }
        if (!body || typeof body !== 'object' || !Number.isSafeInteger(body.appId) || body.appId <= 0 || body.appId > 9999999999) throw new ApiError(400, 'Выберите игру из списка Steam.')
        if (body.website) throw new ApiError(400, 'Не удалось отправить предложение.')
        if (translatedIds.has(body.appId)) throw new ApiError(409, 'Мой перевод этой игры уже есть в архиве.')
        await submissionLimit(request, env, context)
        const game = await details(body.appId, context)
        const result = await env.DB.prepare('INSERT INTO suggestions (app_id, name, genres, developers, publishers, release_date, steam_url, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(app_id) DO NOTHING')
          .bind(game.appId, game.name, JSON.stringify(game.genres), JSON.stringify(game.developers), JSON.stringify(game.publishers), game.releaseDate, game.steamUrl, game.image).run()
        return json({ alreadySuggested: result.meta.changes === 0 }, result.meta.changes ? 201 : 200)
      }
      return json({ error: 'Страница не найдена.' }, 404)
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status)
      console.error('Suggestions API:', error instanceof Error ? error.message : 'Unknown error')
      return json({ error: 'Не удалось выполнить запрос. Попробуйте позже.' }, 503)
    }
  },
}
