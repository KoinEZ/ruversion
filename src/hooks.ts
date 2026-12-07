import { useMemo, useState } from 'react'
import { games } from './data'
import type { Status } from './types'

export function useCatalog() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | Status>('all')
  const [genre, setGenre] = useState('all')
  const [sort, setSort] = useState('new')
  const filtered = useMemo(() => {
    const search = query.toLocaleLowerCase('ru').trim().replace(/[’']/g, '')
    const list = games.filter(game =>
      (status === 'all' || game.status === status) &&
      (genre === 'all' || game.genre === genre) &&
      `${game.title} ${game.genre}`.toLocaleLowerCase('ru').replace(/[’']/g, '').includes(search),
    )
    return sort === 'az' ? list.sort((a, b) => a.title.localeCompare(b.title)) : list
  }, [query, status, genre, sort])
  const reset = () => { setQuery(''); setStatus('all'); setGenre('all') }
  return { query, setQuery, status, setStatus, genre, setGenre, sort, setSort, filtered, reset }
}
