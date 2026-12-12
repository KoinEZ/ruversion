import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

test('Steam suggestions API with real D1 SQLite', async t => {
  const source = await readFile(new URL('../suggestions-worker.mjs', import.meta.url), 'utf8')
  const projects = await readFile(new URL('../../src/data/games.json', import.meta.url), 'utf8')
  const schema = await readFile(new URL('../suggestions-schema.sql', import.meta.url), 'utf8')
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true,
    script: source.replace("import projects from '../src/data/games.json' with { type: 'json' }", `const projects = ${projects}`),
    compatibilityDate: '2026-12-07',
    d1Databases: ['DB'],
    bindings: { RATE_LIMIT_SALT: 'test-salt', ALLOWED_ORIGINS: 'https://ruversion.ru' },
    outboundService: async request => {
      const url = new URL(request.url)
      assert.equal(url.hostname, 'store.steampowered.com')
      if (url.pathname === '/api/storesearch/') {
        if (url.searchParams.get('term') === 'unavailable') return new Response('unavailable', { status: 503 })
        return Response.json({ items: [{ type: 'app', id: 367520, name: 'Hollow Knight', tiny_image: 'https://shared.fastly.steamstatic.com/image.jpg' }, { type: 'sub', id: 123, name: 'Bundle' }] })
      }
      const appId = Number(url.searchParams.get('appids'))
      return Response.json({ [appId]: { success: true, data: {
        type: appId === 123 ? 'dlc' : 'game', steam_appid: appId, name: 'Hollow Knight',
        header_image: 'https://shared.fastly.steamstatic.com/header.jpg',
        genres: [{ description: 'Инди' }], developers: ['Team Cherry'], publishers: ['Team Cherry'], release_date: { date: '24 фев. 2017 г.' },
      } } })
    },
  }))
  t.after(() => mf.dispose())
  const db = await mf.getD1Database('DB')
  await db.exec(schema.replaceAll('\n', ' '))
  const call = (path, options = {}) => mf.dispatchFetch(`https://api.example/api/${path}`, options)
  const post = (body, ip = '192.0.2.1') => call('suggestions', {
    method: 'POST', headers: { Origin: 'https://ruversion.ru', 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify(body),
  })

  await t.test('search returns Steam names and excludes bundles', async () => {
    const response = await call('steam/search?q=Hollow', { headers: { Origin: 'https://ruversion.ru' } })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://ruversion.ru')
    assert.deepEqual((await response.json()).items.map(item => item.name), ['Hollow Knight'])
  })
  await t.test('Steam failures are reported as unavailable', async () => {
    assert.equal((await call('steam/search?q=unavailable')).status, 503)
  })
  await t.test('details include canonical Steam metadata and reject DLC', async () => {
    const response = await call('steam/apps/367520')
    const { game } = await response.json()
    assert.equal(game.name, 'Hollow Knight')
    assert.deepEqual(game.genres, ['Инди'])
    assert.equal((await call('steam/apps/123')).status, 400)
  })
  await t.test('submission stores Steam data and deduplicates app IDs', async () => {
    const first = await post({ appId: 367520, name: 'Forged title', genres: ['Forged'] })
    assert.equal(first.status, 201)
    const row = await db.prepare('SELECT * FROM suggestions WHERE app_id = ?').bind(367520).first()
    assert.equal(row.name, 'Hollow Knight')
    assert.deepEqual(JSON.parse(row.genres), ['Инди'])
    const second = await post({ appId: 367520 })
    assert.equal(second.status, 200)
    assert.equal((await second.json()).alreadySuggested, true)
    assert.equal((await db.prepare('SELECT COUNT(*) AS total FROM suggestions').first()).total, 1)
  })
  await t.test('cross-origin requests, spam fields and translated games are rejected', async () => {
    assert.equal((await call('suggestions', { method: 'POST', headers: { Origin: 'https://untrusted.example' } })).status, 403)
    assert.equal((await post({ appId: 367520, website: 'spam' })).status, 400)
    for (const game of JSON.parse(projects)) assert.equal((await post({ appId: game.appId })).status, 409, game.title)
    assert.equal((await post({ appId: '367520' })).status, 400)
  })
  await t.test('daily rate limit is enforced in SQLite without storing raw IPs', async () => {
    for (let index = 0; index < 5; index++) assert.equal((await post({ appId: 367520 }, '192.0.2.2')).status, 200)
    assert.equal((await post({ appId: 367520 }, '192.0.2.2')).status, 429)
    const { results } = await db.prepare('SELECT key FROM suggestion_limits').all()
    assert.ok(results.every(row => /^[a-f0-9]{64}$/.test(row.key)))
  })
})
