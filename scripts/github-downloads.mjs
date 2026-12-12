const archive = /\.(?:zip|rar|7z|tar\.gz)(?:[?#].*)?$/i

async function github(path, fetcher) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  const response = await fetcher(`https://api.github.com/repos/KoinEZ/${path}`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error(`GitHub ${response.status}: ${path}`)
  return response.json()
}

export async function githubDownloads(slug, readme, fetcher = fetch) {
  const fromReadme = [...readme.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].flatMap(([, label, href]) => {
    const url = new URL(href, `https://raw.githubusercontent.com/KoinEZ/${slug}/refs/heads/main/`)
    return url.protocol === 'https:' && archive.test(url.href) ? [{ label: label.replaceAll('`', ''), url: url.href }] : []
  })
  const releases = (await github(`${slug}/releases?per_page=100`, fetcher)).filter(release => !release.draft)
  const latest = releases.find(release => !release.prerelease && release.assets.some(asset => archive.test(asset.name)))
    || releases.find(release => release.assets.some(asset => archive.test(asset.name)))
  const assets = (latest?.assets || []).filter(asset => archive.test(asset.name)).map(asset => ({ label: asset.name, url: asset.browser_download_url }))
  const downloads = [...fromReadme, ...assets]

  // Some older releases keep archives in their tagged Git tree instead of release assets.
  if (!downloads.length && releases.length) {
    const release = releases.find(release => !release.prerelease) || releases[0]
    const tree = await github(`${slug}/git/trees/${encodeURIComponent(release.tag_name)}?recursive=1`, fetcher)
    if (tree.truncated) throw new Error(`Incomplete release tree: ${slug}`)
    downloads.push(...tree.tree.filter(file => file.type === 'blob' && archive.test(file.path)).map(file => ({
      label: file.path.split('/').at(-1),
      url: `https://raw.githubusercontent.com/KoinEZ/${slug}/${encodeURIComponent(release.tag_name)}/${file.path.split('/').map(encodeURIComponent).join('/')}`,
    })))
  }
  const seen = new Set()
  return downloads.filter(file => {
    if (seen.has(file.url)) return false
    seen.add(file.url)
    return true
  })
}
