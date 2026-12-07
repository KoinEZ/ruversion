import { useMemo, useState } from 'react'
import { games } from './data'
import type { Status } from './types'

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
