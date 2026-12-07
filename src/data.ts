import projects from './data/games.json'
import type { Game, Status } from './types'

export const games = projects as Game[]
export const getGame = (slug: string) => games.find(game => game.slug === slug)!
export const statusLabels: Record<Status, string> = {
  ready: 'Готов', beta: 'Бета', partial: 'Не завершён', archive: 'Архив',
}
export const filters: { value: 'all' | Status; label: string }[] = [
  { value: 'all', label: 'Все переводы' },
  { value: 'ready', label: 'Готовые' },
  { value: 'beta', label: 'Бета' },
  { value: 'partial', label: 'Не завершён' },
  { value: 'archive', label: 'Архив' },
]
export const countByStatus = (status: string) => status === 'all' ? games.length : games.filter(g => g.status === status).length
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
