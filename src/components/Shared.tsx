import { ArrowUpRight, Search, X, Github, ArrowRight, RotateCcw, Layers } from 'lucide-react'
import { filters, countByStatus, statusLabels } from '../data'
import { desktopSkins, isDesktopSkin } from '../data/desktopSkins'
import type { Status, Theme } from '../types'

export function GitHubLink({ compact = false }: { compact?: boolean }) {
  return <a className="github-link" href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><Github size={17} />{!compact && <span>GitHub</span>}<ArrowUpRight size={15} /></a>
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-${status}`}><i />{statusLabels[status]}</span>
}

export function SearchBox({ value, onChange, placeholder = 'Найти игру…' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="search-box"><Search size={18} /><input aria-label="Поиск игры" type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} />{value && <button aria-label="Очистить поиск" onClick={() => onChange('')}><X size={16} /></button>}</div>
}

export function Filters({ value, onChange }: { value: string; onChange: (value: 'all' | Status) => void }) {
  return <div className="filter-list" aria-label="Статус перевода">{filters.map(filter => <button key={filter.value} className={value === filter.value ? 'is-active' : ''} onClick={() => onChange(filter.value)} aria-pressed={value === filter.value}>{filter.label}<span>{countByStatus(filter.value)}</span></button>)}</div>
}

export function EmptyState({ onReset }: { onReset: () => void }) {
  return <div className="empty-state"><Search size={30} /><h3>Пока ничего не нашлось</h3><p>Попробуйте другое название или сбросьте фильтры.</p><button onClick={onReset}><RotateCcw size={16} />Сбросить фильтры</button></div>
}

export function VersionSwitcher({ theme }: { theme: Theme }) {
  const isRetroDesktop = theme === 'desktop' || isDesktopSkin(theme)
  const isDarkDesktop = ['phosphor', 'obscura', 'nexus', 'midnight'].includes(theme)
  const isStudio = desktopSkins.find(skin => skin.id === theme)?.collection === 'studio'
  const visibleSkins = desktopSkins.filter(skin => skin.collection === (isStudio ? 'studio' : 'landscape'))
  if (isRetroDesktop) return <nav className="version-switcher retro-versions" aria-label="Выбор версии сайта">
    <a className={`retro-original ${theme === 'desktop' ? 'selected' : ''}`} href="#/desktop" aria-label="Исходный рабочий стол" aria-current={theme === 'desktop' ? 'page' : undefined} title="Исходный рабочий стол"><span>✳</span><span className="retro-original-label">KoinOS 98</span></a>
    <span className="retro-switcher-divider" />
    {visibleSkins.map(skin => <a key={skin.id} href={`#/${skin.id}`} className={theme === skin.id ? 'selected' : ''} aria-current={theme === skin.id ? 'page' : undefined}><i className={`version-dot dot-${skin.id}`} /><span className="version-number">{skin.number}</span><span className="version-name">{skin.title}</span></a>)}
    <a className="retro-group-link" href={isStudio ? '#/desktop-lagoon' : '#/desktop-bureau'} aria-label={isStudio ? 'Варианты 01–04' : 'Новые варианты 05–08'} title={isStudio ? 'Варианты 01–04' : 'Новые варианты 05–08'}>{isStudio ? '01–04' : '05–08'}<ArrowRight size={12} /></a>
    <a className="switcher-other" href="#/phosphor" aria-label="Четыре тёмных рабочих стола" title="Тёмные рабочие столы"><Layers size={14} /></a>
    <a className="switcher-other retro-previous" href="#/paper" aria-label="Предыдущие версии сайта" title="Предыдущие версии"><ArrowRight size={14} /></a>
  </nav>
  const versions: { id: Theme; title: string; number: string }[] = isDarkDesktop ? [
    { id: 'phosphor', title: 'Фосфор', number: '01' },
    { id: 'obscura', title: 'Обскура', number: '02' },
    { id: 'nexus', title: 'Нексус', number: '03' },
    { id: 'midnight', title: 'Полночь', number: '04' },
  ] : [
    { id: 'paper', title: 'Бумага', number: '01' },
    { id: 'signal', title: 'Сигнал', number: '02' },
    { id: 'arcade', title: 'Плакат', number: '03' },
    { id: 'desktop', title: 'Рабочий стол', number: '04' },
  ]
  return <nav className={`version-switcher ${isDarkDesktop ? 'desktop-versions' : ''}`} aria-label="Выбор версии сайта"><span className="switcher-label">{isDarkDesktop ? 'Рабочие столы' : 'Четыре мира'}<ArrowRight size={14} /></span>{versions.map(version => <a key={version.id} href={`#/${version.id}`} className={theme === version.id ? 'selected' : ''} aria-current={theme === version.id ? 'page' : undefined}><i className={`version-dot dot-${version.id}`} /><span className="version-number">{version.number}</span><span className="version-name">{version.title}</span></a>)}<a className="switcher-other" href={isDarkDesktop ? '#/desktop' : '#/phosphor'} aria-label={isDarkDesktop ? 'Предыдущие версии сайта' : 'Четыре тёмных рабочих стола'} title={isDarkDesktop ? 'Предыдущие версии' : 'Тёмные рабочие столы'}><Layers size={14} /></a></nav>
}
