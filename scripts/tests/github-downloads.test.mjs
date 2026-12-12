import test from 'node:test'
import assert from 'node:assert/strict'
import { githubDownloads } from '../github-downloads.mjs'

const mockGithub = routes => async url => {
  const route = String(url).replace('https://api.github.com/repos/KoinEZ/', '')
  assert.ok(Object.hasOwn(routes, route), `Unexpected request: ${route}`)
  return Response.json(routes[route])
}

test('finds release archives without README links, including RAR, and ignores source bundles', async () => {
  const url = 'https://github.com/KoinEZ/example/releases/download/v1/Translation.rar'
  const files = await githubDownloads('example', '# Translation', mockGithub({
    'example/releases?per_page=100': [
      { draft: true, assets: [{ name: 'Private.zip', browser_download_url: 'https://example.com/private.zip' }] },
      { prerelease: false, zipball_url: 'https://api.github.com/source.zip', assets: [{ name: 'Translation.rar', browser_download_url: url }, { name: 'checksums.txt' }] },
    ],
  }))
  assert.deepEqual(files, [{ label: 'Translation.rar', url }])
})

test('keeps alternate game versions and does not duplicate README links to release assets', async () => {
  const url = 'https://github.com/KoinEZ/example/releases/download/v1/Old.zip'
  const files = await githubDownloads('example', `[Current](New.zip)\n[Older version](${url})`, mockGithub({
    'example/releases?per_page=100': [{ assets: [{ name: 'Old.zip', browser_download_url: url }] }],
  }))
  assert.deepEqual(files.map(file => file.url), ['https://raw.githubusercontent.com/KoinEZ/example/refs/heads/main/New.zip', url])
  assert.equal(files[1].label, 'Older version')
})

test('recovers the actual archive from a Cyrillic release tag and preserves its filename version', async () => {
  const files = await githubDownloads('psycho-sleuth', '# Final release', mockGithub({
    'psycho-sleuth/releases?per_page=100': [{ tag_name: 'Русификатор', name: 'Версия 1.0', assets: [] }],
    [`psycho-sleuth/git/trees/${encodeURIComponent('Русификатор')}?recursive=1`]: { tree: [{ type: 'blob', path: 'PsychoSleuth_RU_v0.15.zip' }, { type: 'blob', path: 'README.md' }] },
  }))
  assert.deepEqual(files, [{ label: 'PsychoSleuth_RU_v0.15.zip', url: `https://raw.githubusercontent.com/KoinEZ/psycho-sleuth/${encodeURIComponent('Русификатор')}/PsychoSleuth_RU_v0.15.zip` }])
})

test('fails on GitHub errors instead of silently deleting existing downloads', async () => {
  await assert.rejects(githubDownloads('example', '[Translation](Translation.zip)', async () => new Response('', { status: 403 })), /GitHub 403/)
})
