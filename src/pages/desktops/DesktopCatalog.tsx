import { ArrowUpRight, ArrowDownToLine, Search, X, LayoutGrid, List, Folder, ChevronRight, HardDrive, FileArchive, BookOpen } from 'lucide-react'
import { asset, games, statusLabels, countByStatus, filters } from '../../data'
import { EmptyState } from '../../components/Shared'
import DesktopWindow from './DesktopWindow'
import type { DesktopSystem } from './useDesktopSystem'
import type { DesktopVariant, PageProps } from '../../types'

const windowTitles: Record<DesktopVariant, string> = {
  phosphor: 'translations / файловый менеджер',
  obscura: 'Библиотека переводов',
  nexus: 'TRANSLATION DATABASE / 019',
  midnight: 'Мои переводы',
}

export default function DesktopCatalog({ variant, system, onOpen }: { variant: DesktopVariant; system: DesktopSystem } & Pick<PageProps, 'onOpen'>) {
  const { catalog } = system
  const isMidnight = variant === 'midnight'
  return <DesktopWindow id="catalog" title={windowTitles[variant]} system={system}>
    <div className="os-catalog-body">
      {isMidnight && <aside className="midnight-finder-sidebar">
        <p>ИЗБРАННОЕ</p>
        {filters.map(filter => <button key={filter.value} className={catalog.status === filter.value ? 'active' : ''} onClick={() => catalog.setStatus(filter.value)}><Folder size={15} /><span>{filter.label}</span><small>{countByStatus(filter.value)}</small></button>)}
        <p className="midnight-sidebar-bottom-label">МЕСТА</p>
        <a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><HardDrive size={15} />GitHub<ArrowUpRight size={12} /></a>
        <div className="midnight-sidebar-note"><span>RU</span><p>Маленькая коллекция.<br />Большие истории.</p></div>
      </aside>}
      <div className="os-catalog-main">
        <div className="os-catalog-path"><span>{variant === 'phosphor' ? '~' : <Folder size={13} />}</span><span>KoinEZ</span><ChevronRight size={11} /><span>{variant === 'obscura' ? 'Собрание историй' : 'Русификаторы'}</span><span className="os-path-count">{games.length} {variant === 'obscura' ? 'изданий' : 'проектов'}</span></div>
        {variant === 'obscura' && <div className="obscura-library-heading"><BookOpen size={23} strokeWidth={1} /><div><h2>Истории обретают голос.</h2><p>Собрание переводов для тех, кто читает между строк.</p></div><span>Ⅰ—ⅩⅨ</span></div>}
        <div className="os-catalog-toolbar">
          <label className="os-search"><Search size={15} /><input type="search" aria-label="Поиск игры" placeholder={variant === 'phosphor' ? 'find / название игры_' : variant === 'obscura' ? 'Найти историю…' : 'Найти игру…'} value={catalog.query} onChange={event => catalog.setQuery(event.target.value)} />{catalog.query ? <button aria-label="Очистить поиск" onClick={() => catalog.setQuery('')}><X size={13} /></button> : <kbd>⌘ K</kbd>}</label>
          {!isMidnight && <select aria-label="Статус перевода" value={catalog.status} onChange={event => catalog.setStatus(event.target.value as typeof catalog.status)}><option value="all">Все статусы</option><option value="ready">Готовые</option><option value="beta">Бета</option><option value="partial">Не завершён</option><option value="archive">Архив</option></select>}
          <div className="os-view-toggle"><button aria-label="Вид сеткой" aria-pressed={system.view === 'grid'} className={system.view === 'grid' ? 'active' : ''} onClick={() => system.setView('grid')}><LayoutGrid size={15} /></button><button aria-label="Вид списком" aria-pressed={system.view === 'list'} className={system.view === 'list' ? 'active' : ''} onClick={() => system.setView('list')}><List size={16} /></button></div>
        </div>
        {variant === 'nexus' && <div className="nexus-catalog-tabs">{filters.slice(0, 3).map(filter => <button key={filter.value} aria-pressed={catalog.status === filter.value} className={catalog.status === filter.value ? 'active' : ''} onClick={() => catalog.setStatus(filter.value)}>{filter.label}<span>{String(countByStatus(filter.value)).padStart(2, '0')}</span></button>)}<span>EN <ChevronRight size={10} /> RU</span></div>}
        <div className={`os-files os-view-${system.view}`}>
          {system.view === 'list' && <div className="os-list-heading"><span>ИМЯ / НАЗВАНИЕ</span><span>ЖАНР</span><span>СТАТУС</span><span>RU</span></div>}
          {catalog.filtered.map(game => <button className={`os-game os-game-${game.status}`} key={game.slug} onClick={() => onOpen(game)} aria-label={`${game.title} — ${statusLabels[game.status]}`}>
            <span className="os-file-number">{String(games.indexOf(game) + 1).padStart(2, '0')}</span>
            <div className="os-game-art"><img loading="lazy" src={asset(game.image)} alt="" /><span className="os-game-art-mark">{variant === 'obscura' ? 'РУССКОЕ ИЗДАНИЕ' : 'RU'}</span>{variant === 'nexus' && <span className="nexus-card-cross" aria-hidden="true">+</span>}</div>
            <div className="os-game-info"><h3>{game.title}</h3><span className="os-game-version">{game.version ? `v${game.version}` : variant === 'obscura' ? 'Перевод KoinEZ' : 'Локализация RU'}</span></div>
            <span className="os-game-genre">{game.genre}</span>
            <span className={`os-game-status os-status-${game.status}`}><i />{statusLabels[game.status]}</span>
            <span className="os-game-action">{game.downloads.length ? <ArrowDownToLine size={15} /> : <ArrowUpRight size={15} />}</span>
          </button>)}
          {!catalog.filtered.length && <EmptyState onReset={catalog.reset} />}
        </div>
        <div className="os-catalog-status"><span><FileArchive size={12} />{catalog.filtered.length} {variant === 'obscura' ? 'историй в собрании' : 'проектов'}</span><span><i />{countByStatus('ready')} готовы к игре</span><span>{variant === 'phosphor' ? 'ACCESS: FREE' : 'Без регистрации'}</span></div>
      </div>
    </div>
  </DesktopWindow>
}
