import { Search, RotateCcw } from 'lucide-react'
import { statusLabels } from '../data'
import type { Status } from '../types'

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-${status}`}><i />{statusLabels[status]}</span>
}

export function EmptyState({ onReset }: { onReset: () => void }) {
  return <div className="empty-state"><Search size={30} /><h3>Пока ничего не нашлось</h3><p>Попробуйте другое название или сбросьте фильтры.</p><button onClick={onReset}><RotateCcw size={16} />Сбросить фильтры</button></div>
}

