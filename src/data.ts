import projects from './data/games.json'
import type { Game, Status } from './types'

export const games = projects as Game[]
export const statusLabels: Record<Status, string> = {
  ready: 'Готов', beta: 'Бета', partial: 'Не завершён', archive: 'Архив',
}
export const countByStatus = (status: string) => status === 'all' ? games.length : games.filter(g => g.status === status).length
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
