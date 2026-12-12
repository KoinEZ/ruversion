import { useEffect, useMemo, useState } from 'react'
import { games } from './data'
import type { Status } from './types'

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('ruversion-theme')
      if (saved === 'light' || saved === 'dark') return saved
    } catch { /* The theme still works when browser storage is unavailable. */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111c2a' : '#263d56')
    try { localStorage.setItem('ruversion-theme', theme) } catch { /* Storage is optional. */ }
  }, [theme])
  return { theme, toggleTheme: () => setTheme(current => current === 'dark' ? 'light' : 'dark') }
}

export function useCatalog() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | Status>('all')
  const filtered = useMemo(() => {
    const search = query.toLocaleLowerCase('ru').trim().replace(/[’']/g, '')
    return games.filter(game =>
      (status === 'all' || game.status === status) &&
      `${game.title} ${game.genre}`.toLocaleLowerCase('ru').replace(/[’']/g, '').includes(search),
    )
  }, [query, status])
  const reset = () => { setQuery(''); setStatus('all') }
  return { query, setQuery, status, setStatus, filtered, reset }
}
