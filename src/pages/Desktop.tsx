import { useRef, useState, useEffect, type PointerEvent } from 'react'
import { ArrowUpRight, LayoutGrid, List, Minus, Square, X, ChevronRight, ChevronUp, FolderOpen, HardDrive, Globe2, BookOpen, HandCoins, Pin, Volume2, Search, Info, CornerDownLeft, Star } from 'lucide-react'
import { games, asset, statusLabels, countByStatus } from '../data'
import { useCatalog } from '../hooks'
import { EmptyState } from '../components/Shared'
import { desktopSkins } from '../data/desktopSkins'
import type { DesktopSkin, PageProps } from '../types'
import './desktop.css'
import './desktop-skins.css'
import './desktop-studio.css'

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
    if (!start.current || window.innerWidth < 760) return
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

export default function Desktop({ onOpen, onInfo, skin }: PageProps & { skin?: DesktopSkin }) {
  const edition = desktopSkins.find(edition => edition.id === skin)
  const isStudio = edition?.collection === 'studio'
  const catalog = useCatalog()
  const [showArchive, setShowArchive] = useState(true)
  const [showWelcome, setShowWelcome] = useState(true)
  const [maximized, setMaximized] = useState(false)
  const [listView, setListView] = useState(false)
  const [startMenu, setStartMenu] = useState(false)
  const [activeWindow, setActiveWindow] = useState<'welcome' | 'archive'>('archive')
  const [clock, setClock] = useState(new Date())
  const explorerDrag = useDrag()
  const welcomeDrag = useDrag()
  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(timer) }, [])
  useEffect(() => {
    if (!startMenu) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setStartMenu(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [startMenu])
  const openArchive = () => { setShowArchive(true); setActiveWindow('archive'); setStartMenu(false) }
  return <div className={`desktop-page${skin ? ` desktop-skinned ${skin}` : ''}${isStudio ? ' desktop-studio' : ''}`}>
    <header className="desktop-menubar"><a className="desktop-system-logo" href={`#/${skin || 'desktop'}`}><span>✳</span>KoinOS<sup>98</sup></a><nav><button onClick={openArchive}>Архив</button><button onClick={() => onInfo('help')}>Справка</button><button onClick={() => onInfo('about')}>О системе</button></nav><div className="desktop-menu-right"><span><i />В сети</span><span className="desktop-language">RU</span><Volume2 size={15} /><time>{clock.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</time></div></header>
    <main className="desktop-workspace"><div className="desktop-wallpaper" aria-hidden="true"><div className="desktop-wallpaper-sun" /><div className="desktop-mountain mountain-one" /><div className="desktop-mountain mountain-two" /><div className="desktop-wallpaper-grid" /><div className="desktop-wallpaper-type">{isStudio ? <>LOCAL<br /><em>FILES / RU</em></> : <>make yourself<br /><em>understood.</em></>}</div><div className="desktop-wallpaper-label">{edition?.label || 'KOINEZ PERSONAL TRANSLATION SYSTEM'}<br />VERSION 19.0 / LANGUAGE: RUSSIAN</div></div>
      <div className="desktop-shortcuts"><button onClick={openArchive}><PixelFolder /><span>Мои переводы</span></button><button onClick={() => onInfo('help')}><span className="desktop-shortcut-art"><BookOpen size={38} strokeWidth={1.3} /></span><span>Прочти меня.txt</span></button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><span className="desktop-shortcut-art globe-shortcut"><Globe2 size={42} strokeWidth={1.3} /><ArrowUpRight size={16} /></span><span>Интернет</span></a><a href="https://boosty.to/koinez" target="_blank" rel="noreferrer"><span className="desktop-shortcut-art support-shortcut"><HandCoins size={38} strokeWidth={1.4} /></span><span>Поддержать</span></a></div>
      {showWelcome && <section
        className="retro-window welcome-window"
        style={{ ...welcomeDrag.style, zIndex: activeWindow === 'welcome' ? 7 : 4 }}
        onPointerDown={() => setActiveWindow('welcome')}
        onFocus={() => setActiveWindow('welcome')}
      >
        <div className="retro-titlebar" {...welcomeDrag.events}>
          <span><Star size={13} />Добро пожаловать!</span>
          <button aria-label="Закрыть приветствие" onClick={() => setShowWelcome(false)}><X size={13} /></button>
        </div>
        <div className="welcome-content">
          <div className="welcome-disk"><HardDrive size={42} strokeWidth={1.5} /><span>РУ</span></div>
          <p className="welcome-kicker">{isStudio ? 'НЕЗАВИСИМАЯ ЛОКАЛИЗАЦИЯ' : 'ХОРОШО, ЧТО ВЫ ЗДЕСЬ.'}</p>
          <h1>{isStudio ? <>Игры.<br />На вашем<br /><em>языке.</em></> : <>Ваши игры.<br />Ваш язык.<br /><em>Ваш мир.</em></>}</h1>
          <p>{isStudio ? <>Русификаторы для инди-игр.<br />Файлы, версии и инструкции.</> : <>Небольшая коллекция переводов<br />для больших впечатлений.</>}</p>
          <button className="retro-button welcome-open" onClick={openArchive}><PixelFolder small />Открыть архив<CornerDownLeft size={15} /></button>
          <div className="welcome-stats"><span>{games.length} игр</span><span>100% бесплатно</span><span>EN → RU</span></div>
        </div>
      </section>}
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
        <div className="explorer-menu"><button onClick={catalog.reset}>Все файлы</button><button onClick={() => setListView(!listView)}>Вид</button><button onClick={() => onInfo('help')}>Установка</button><button onClick={() => onInfo('about')}>Свойства</button></div>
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
    {startMenu && <><button className="desktop-menu-backdrop" aria-label="Закрыть меню Пуск" onClick={() => setStartMenu(false)} /><div className="desktop-start-menu"><div className="start-menu-brand">KoinOS<span>98</span></div><div><button onClick={openArchive}><FolderOpen size={19} />Мои переводы<ChevronRight size={14} /></button><button onClick={() => { setShowWelcome(true); setStartMenu(false) }}><Star size={19} />Приветствие</button><button onClick={() => { onInfo('help'); setStartMenu(false) }}><BookOpen size={19} />Как установить</button><button onClick={() => { onInfo('about'); setStartMenu(false) }}><Info size={19} />О системе</button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><Globe2 size={19} />GitHub<ArrowUpRight size={14} /></a></div></div></>}
    <footer className="desktop-taskbar">
      <button className={`desktop-start retro-button ${startMenu ? 'active' : ''}`} aria-expanded={startMenu} onClick={() => setStartMenu(!startMenu)}><span aria-hidden="true">✳</span>Пуск</button>
      <span className="taskbar-separator" />
      <button className={`desktop-task ${showArchive ? 'task-active' : ''}`} onClick={() => { setShowArchive(!showArchive); setActiveWindow('archive') }}><PixelFolder small />Мои переводы</button>
      <button className={`desktop-task welcome-task ${showWelcome ? 'task-active' : ''}`} onClick={() => { setShowWelcome(!showWelcome); setActiveWindow('welcome') }}><Star size={14} />Добро пожаловать!</button>
      <span className="taskbar-right"><span>Любительские переводы KoinEZ</span><i />RU</span>
    </footer>
  </div>
}
