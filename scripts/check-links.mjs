import { readFile, mkdir, writeFile } from 'node:fs/promises'

const games = JSON.parse(await readFile('src/data/games.json', 'utf8'))
const downloads = games.flatMap(game => game.downloads.map(file => ({ game: game.title, ...file })))
const results = []
for (let i = 0; i < downloads.length; i += 4) {
  const batch = await Promise.all(downloads.slice(i, i + 4).map(async file => {
    try {
      const response = await fetch(file.url, { method: 'HEAD', signal: AbortSignal.timeout(20000) })
      const result = { game: file.game, label: file.label, status: response.status, ok: response.ok, url: file.url }
      console.log(`${response.status} ${file.game}: ${file.label}`)
      return result
    } catch (error) {
      console.log(`ERROR ${file.game}: ${error.message}`)
      return { ...file, ok: false, error: error.message }
    }
  }))
  results.push(...batch)
}
await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/download-links.json', JSON.stringify(results, null, 2))
console.log(`${results.filter(r => r.ok).length}/${results.length} download links available.`)
if (results.some(r => !r.ok)) process.exitCode = 1
