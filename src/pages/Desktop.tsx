import { useRef, useState, useEffect, type PointerEvent } from 'react'
import { ArrowUpRight, LayoutGrid, List, Minus, Square, X, ChevronRight, ChevronUp, FolderOpen, Globe2, BookOpen, HandCoins, Pin, Volume2, Search, Info, Gamepad2, Moon, Sun, Languages } from 'lucide-react'
import { asset, statusLabels, countByStatus } from '../data'
import { useCatalog } from '../hooks'
import { EmptyState } from '../components/Shared'
import { Suggestions } from '../components/Suggestions'
import { TranslationRequests } from '../components/TranslationRequests'
import type { PageProps } from '../types'
import './desktop.css'
import './blueprint.css'

function PixelFolder({ color = 'var(--retro-folder, #f6d16c)', small = false }: { color?: string; small?: boolean }) {
  return <svg className={small ? 'pixel-folder small' : 'pixel-folder'} viewBox="0 0 64 56" fill="none" aria-hidden="true"><path d="M4 12V6h22l6 6h26v38H4V12Z" fill={color} stroke="var(--retro-folder-line, #282527)" strokeWidth="3" /><path d="M4 20h56l-5 30H4V20Z" fill={color} stroke="var(--retro-folder-line, #282527)" strokeWidth="3" /><path d="M7 24h48M8 28h44" stroke="white" strokeOpacity=".65" strokeWidth="2" /><path d="M9 46h42" stroke="var(--retro-folder-shade, #b58d43)" strokeWidth="2" /></svg>
}

function useDrag() {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return
    start.current = { x: event.clientX, y: event.clientY, offsetX: offset.x, offsetY: offset.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!start.current || window.innerWidth <= 1100) return
    const windowElement = event.currentTarget.parentElement!
    const bounds = windowElement.getBoundingClientRect()
    const proposedX = start.current.offsetX + event.clientX - start.current.x
    const proposedY = start.current.offsetY + event.clientY - start.current.y
    const originLeft = bounds.left - offset.x
    const originTop = bounds.top - offset.y
    setOffset({ x: Math.max(-originLeft + 12, Math.min(window.innerWidth - originLeft - bounds.width - 12, proposedX)), y: Math.max(-originTop + 45, Math.min(window.innerHeight - originTop - 110, proposedY)) })
  }
  return { style: { transform: `translate(${offset.x}px, ${offset.y}px)` }, events: { onPointerDown, onPointerMove, onPointerUp: () => { start.current = null } }, reset: () => setOffset({ x: 0, y: 0 }) }
}

export default function Desktop({ onOpen, onInfo, theme, onToggleTheme }: PageProps & { theme: 'light' | 'dark'; onToggleTheme: () => void }) {
  const catalog = useCatalog()
  const [showArchive, setShowArchive] = useState(true)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const [showRequests, setShowRequests] = useState(true)
  const [maximized, setMaximized] = useState(false)
  const [listView, setListView] = useState(false)
  const [startMenu, setStartMenu] = useState(false)
  const [activeWindow, setActiveWindow] = useState<'suggestions' | 'archive' | 'requests'>('archive')
  const [clock, setClock] = useState(new Date())
  const explorerDrag = useDrag()
  const suggestionsDrag = useDrag()
  const requestsDrag = useDrag()
  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(timer) }, [])
  useEffect(() => {
    if (!startMenu) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setStartMenu(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [startMenu])
  const openArchive = () => { setShowArchive(true); setActiveWindow('archive'); setStartMenu(false) }
  const openSuggestions = () => { setShowSuggestions(true); setActiveWindow('suggestions'); setStartMenu(false) }
  const openRequests = () => { setShowRequests(true); setActiveWindow('requests'); setStartMenu(false) }
  return <div className="desktop-page desktop-blueprint">
    <header className="desktop-menubar"><a className="desktop-system-logo" href="./"><span>✳</span>ПереводыОС<sup>671</sup></a><nav><button onClick={openArchive}>Архив</button><button onClick={() => onInfo('help')}>Справка</button><button onClick={() => onInfo('about')}>О системе</button></nav><div className="desktop-menu-right"><span><i />В сети</span><span className="desktop-language">RU</span><Volume2 size={15} /><time>{clock.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</time><button className="desktop-theme-toggle" type="button" role="switch" aria-label="Тёмная тема" aria-checked={theme === 'dark'} title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}<span className="theme-toggle-track" aria-hidden="true"><span /></span></button></div></header>
    <main className="desktop-workspace"><div className="desktop-wallpaper" aria-hidden="true"><div className="desktop-wallpaper-sun" /><div className="desktop-wallpaper-grid" /><div className="desktop-wallpaper-type">LOCAL<br /><em>FILES / RU</em></div><div className="desktop-wallpaper-label">BLUEPRINT / LANGUAGE ENGINEERING DEPT.<br />VERSION 671 / LANGUAGE: RUSSIAN</div></div>
      <div className="desktop-shortcuts"><button onClick={openArchive}><PixelFolder /><span>Мои переводы</span></button><button onClick={() => onInfo('help')}><span className="desktop-shortcut-art"><BookOpen size={38} strokeWidth={1.3} /></span><span>Справка</span></button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><span className="desktop-shortcut-art globe-shortcut"><Globe2 size={42} strokeWidth={1.3} /><ArrowUpRight size={16} /></span><span>GitHub</span></a><a href="https://boosty.to/koinez" target="_blank" rel="noreferrer"><span className="desktop-shortcut-art support-shortcut"><HandCoins size={38} strokeWidth={1.4} /></span><span>Поддержать</span></a></div>
      <div className="desktop-side-windows">
      {showSuggestions && <section
        className="retro-window welcome-window suggestion-window"
        style={{ ...suggestionsDrag.style, zIndex: activeWindow === 'suggestions' ? 7 : 4 }}
        onPointerDown={() => setActiveWindow('suggestions')}
        onFocus={() => setActiveWindow('suggestions')}
        aria-label="Предложить игру"
      >
        <div className="retro-titlebar" {...suggestionsDrag.events}>
          <span><Gamepad2 size={13} />Предложить игру</span>
          <button aria-label="Закрыть предложения" onClick={() => setShowSuggestions(false)}><X size={13} /></button>
        </div>
        <Suggestions onOpen={onOpen} />
      </section>}
      {showRequests && <section
        className="retro-window translation-requests-window"
        style={{ ...requestsDrag.style, zIndex: activeWindow === 'requests' ? 7 : 4 }}
        onPointerDown={() => setActiveWindow('requests')}
        onFocus={() => setActiveWindow('requests')}
        aria-labelledby="translation-requests-title"
      >
        <div className="retro-titlebar" {...requestsDrag.events}>
          <span id="translation-requests-title"><Languages size={13} />Запросы на перевод</span>
          <div className="retro-window-controls">
            <button aria-label="Свернуть запросы на перевод" onClick={() => setShowRequests(false)}><Minus size={13} /></button>
            <button aria-label="Закрыть запросы на перевод" onClick={() => setShowRequests(false)}><X size={13} /></button>
          </div>
        </div>
        <TranslationRequests />
      </section>}
      </div>
      {showArchive && <section
        className={`retro-window explorer-window ${maximized ? 'maximized' : ''}`}
        style={{ ...(maximized ? {} : explorerDrag.style), zIndex: activeWindow === 'archive' ? 7 : 5 }}
        onPointerDown={() => setActiveWindow('archive')}
        onFocus={() => setActiveWindow('archive')}
      >
        <div className="retro-titlebar" {...explorerDrag.events}>
          <span><PixelFolder small />Мои переводы</span>
          <div className="retro-window-controls">
            <button aria-label="Свернуть архив" onClick={() => setShowArchive(false)}><Minus size={13} /></button>
            <button aria-label={maximized ? 'Восстановить размер' : 'Развернуть архив'} onClick={() => { setMaximized(!maximized); explorerDrag.reset() }}><Square size={10} /></button>
            <button aria-label="Закрыть архив" onClick={() => setShowArchive(false)}><X size={13} /></button>
          </div>
        </div>
        <div className="explorer-menu"><button onClick={catalog.reset}>Все файлы</button><button onClick={() => setListView(!listView)}>Вид</button><button onClick={() => onInfo('help')}>Справка</button><button onClick={() => onInfo('about')}>Свойства</button></div>
        <div className="explorer-address"><span>Адрес</span><div><PixelFolder small /><span>KoinEZ<ChevronRight size={12} />Русификаторы</span></div><button aria-label="Сбросить фильтры" onClick={catalog.reset}><ChevronUp size={16} /></button></div>
        <div className="explorer-toolbar">
          <div className="explorer-search"><Search size={14} /><input type="search" placeholder="Найти игру…" aria-label="Поиск игры" value={catalog.query} onChange={e => catalog.setQuery(e.target.value)} /></div>
          <select aria-label="Статус перевода" value={catalog.status} onChange={e => catalog.setStatus(e.target.value as typeof catalog.status)}><option value="all">Все статусы</option><option value="ready">Готовые</option><option value="beta">Бета</option><option value="partial">Не завершён</option><option value="archive">Архив</option></select>
          <div className="explorer-view"><button aria-label="Вид сеткой" aria-pressed={!listView} className={!listView ? 'active' : ''} onClick={() => setListView(false)}><LayoutGrid size={15} /></button><button aria-label="Вид списком" aria-pressed={listView} className={listView ? 'active' : ''} onClick={() => setListView(true)}><List size={17} /></button></div>
        </div>
        <div className={`explorer-files ${listView ? 'list-view' : ''}`}>{listView && <div className="explorer-list-heading"><span>Имя</span><span>Тип</span><span>Статус</span></div>}{catalog.filtered.map(game => <button className="desktop-game" key={game.slug} onClick={() => onOpen(game)}><div className="desktop-game-thumbnail"><img loading="lazy" src={asset(game.image)} alt="" /><span>RU</span></div><span className="desktop-game-name">{game.title}</span><span className="desktop-game-genre">{game.genre}</span><span className={`desktop-file-status file-${game.status}`}><i />{statusLabels[game.status]}</span></button>)}{!catalog.filtered.length && <EmptyState onReset={catalog.reset} />}</div>
        <div className="explorer-statusbar"><span>{catalog.filtered.length} объектов</span><span><i />{countByStatus('ready')} готовых переводов</span><span>0 ₽<span className="resize-grip" /></span></div></section>}
      <div className="desktop-postit"><span className="postit-tape" /><Pin size={18} /><p>Переводы игр.<br />Открытый архив.<br /><strong>Без регистрации.</strong></p><span>KOINEZ / EN → RU</span></div>
      {!showArchive && <button className="desktop-restore" onClick={openArchive}><PixelFolder />Архив свёрнут. Открыть?</button>}
    </main>
    {startMenu && <><button className="desktop-menu-backdrop" aria-label="Закрыть меню Пуск" onClick={() => setStartMenu(false)} /><div className="desktop-start-menu"><div className="start-menu-brand">ПереводыОС<span>671</span></div><div><button onClick={openArchive}><FolderOpen size={19} />Мои переводы<ChevronRight size={14} /></button><button onClick={openSuggestions}><Gamepad2 size={19} />Предложить игру</button><button onClick={openRequests}><Languages size={19} />Запросы на перевод</button><button onClick={() => { onInfo('help'); setStartMenu(false) }}><BookOpen size={19} />Справка</button><button onClick={() => { onInfo('about'); setStartMenu(false) }}><Info size={19} />О системе</button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><Globe2 size={19} />GitHub<ArrowUpRight size={14} /></a></div></div></>}
    <footer className="desktop-taskbar">
      <button className={`desktop-start retro-button ${startMenu ? 'active' : ''}`} aria-expanded={startMenu} onClick={() => setStartMenu(!startMenu)}><span aria-hidden="true">✳</span>Пуск</button>
      <span className="taskbar-separator" />
      <button className={`desktop-task ${showArchive ? 'task-active' : ''}`} onClick={() => { setShowArchive(!showArchive); setActiveWindow('archive') }}><PixelFolder small />Мои переводы</button>
      <button className={`desktop-task welcome-task ${showSuggestions ? 'task-active' : ''}`} onClick={() => { setShowSuggestions(!showSuggestions); setActiveWindow('suggestions') }}><Gamepad2 size={14} />Предложить игру</button>
      <button className={`desktop-task requests-task ${showRequests ? 'task-active' : ''}`} onClick={() => { setShowRequests(!showRequests); setActiveWindow('requests') }}><Languages size={14} /><span>Запросы на перевод</span></button>
      <span className="taskbar-right"><span>Неофициальные переводы. Все права на игру принадлежат правообладателям</span><i />RU</span>
    </footer>
  </div>
}
