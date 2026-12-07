import { ArrowUpRight, ArrowRight, Terminal, FolderOpen, BookOpen, Github, HandCoins, Info, Languages, RefreshCcw, Moon, Sparkles, ChevronRight, Radio, Crosshair, Cpu, HardDrive, Star, Power, FileText, Orbit, Disc3, ShieldCheck, Diamond, Volume2 } from 'lucide-react'
import { asset, countByStatus, games, getGame } from '../../data'
import type { DesktopVariant, PageProps } from '../../types'
import { useDesktopSystem, type DesktopSystem } from './useDesktopSystem'
import DesktopWindow from './DesktopWindow'
import DesktopCatalog from './DesktopCatalog'
import { PhosphorWallpaper, ObscuraWallpaper, NexusWallpaper, MidnightWallpaper } from './Wallpapers'
import './desktops.css'
import './phosphor.css'
import './obscura.css'
import './nexus.css'
import './midnight.css'

interface DesktopProps extends PageProps { system: DesktopSystem }

function Clock({ system, date = false }: { system: DesktopSystem; date?: boolean }) {
  return <time className="os-clock" dateTime={system.clock.toISOString()}>{date && <span>{system.clock.toLocaleDateString('ru', { day: 'numeric', month: 'short' })}</span>}{system.clock.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</time>
}

function Dock({ variant, system, onInfo }: { variant: DesktopVariant; system: DesktopSystem } & Pick<PageProps, 'onInfo'>) {
  return <nav className={`os-dock ${variant}-dock`} aria-label="Приложения рабочего стола">
    <button className={`dock-item dock-catalog ${system.windows.catalog ? 'dock-running' : ''}`} aria-label="Открыть каталог переводов" onClick={() => system.open('catalog')}><span><FolderOpen size={25} strokeWidth={1.5} /></span><small>Переводы</small></button>
    <button className={`dock-item dock-welcome ${system.windows.welcome ? 'dock-running' : ''}`} aria-label="Открыть приветствие" onClick={() => system.open('welcome')}><span>{variant === 'obscura' ? <Moon size={25} strokeWidth={1.2} /> : variant === 'phosphor' ? <Terminal size={25} strokeWidth={1.5} /> : <Sparkles size={25} strokeWidth={1.5} />}</span><small>{variant === 'obscura' ? 'Хранитель' : 'Начало'}</small></button>
    <button className="dock-item dock-guide" aria-label="Как установить перевод" onClick={() => onInfo('help')}><span><BookOpen size={25} strokeWidth={1.5} /></span><small>Установка</small></button>
    <span className="dock-separator" />
    <a className="dock-item dock-github" aria-label="KoinEZ на GitHub" href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><span><Github size={25} strokeWidth={1.5} /></span><small>GitHub</small></a>
    <a className="dock-item dock-boosty" aria-label="Поддержать на Boosty" href="https://boosty.to/koinez" target="_blank" rel="noreferrer"><span><HandCoins size={25} strokeWidth={1.5} /></span><small>Поддержать</small></a>
  </nav>
}

function SystemMenu({ system, onInfo }: Pick<DesktopProps, 'system' | 'onInfo'>) {
  if (!system.menu) return null
  return <><button className="os-menu-backdrop" aria-label="Закрыть системное меню" onClick={() => system.setMenu(false)} /><nav className="os-system-menu" aria-label="Системное меню"><div className="os-system-menu-heading"><span>K</span><div>KoinEZ<small>Ваши игры. Ваш язык.</small></div></div><button onClick={() => system.open('catalog')}><FolderOpen size={17} />Открыть каталог<ChevronRight size={13} /></button><button onClick={() => system.open('welcome')}><Sparkles size={17} />Приветствие</button><button onClick={() => { onInfo('help'); system.setMenu(false) }}><BookOpen size={17} />Как установить</button><button onClick={system.resetWindows}><RefreshCcw size={17} />Вернуть окна на место</button><button onClick={() => { onInfo('about'); system.setMenu(false) }}><Info size={17} />О проекте</button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><Github size={17} />GitHub автора<ArrowUpRight size={13} /></a></nav></>
}

function MinimizedRestore({ system }: { system: DesktopSystem }) {
  if (system.windows.catalog) return null
  return <button className="os-restore-catalog" onClick={() => system.open('catalog')}><FolderOpen size={30} /><span>Каталог свёрнут<small>Нажмите, чтобы вернуться к историям</small></span><ArrowUpRight size={18} /></button>
}

function PhosphorDesktop({ system, onOpen, onInfo }: DesktopProps) {
  return <>
    <header className="phosphor-topbar"><button className="phosphor-brand os-menu-trigger" aria-label="Системное меню" aria-expanded={system.menu} onClick={() => system.setMenu(!system.menu)}><Terminal size={18} /><strong>KOINEZ</strong><span>PERSONAL SYSTEM / 01</span></button><nav><button onClick={() => system.open('catalog')}>ФАЙЛЫ</button><button onClick={() => onInfo('help')}>СПРАВКА</button><button onClick={system.resetWindows}>СБРОС ОКОН</button></nav><span className="phosphor-top-right"><i />RU<Clock system={system} /></span></header>
    <main className="os-workspace phosphor-workspace"><PhosphorWallpaper />
      <div className="phosphor-desktop-label"><span>LOCAL DISK (K:)</span><span>19 STORIES · NO LANGUAGE BARRIERS</span></div>
      <Dock variant="phosphor" system={system} onInfo={onInfo} />
      <DesktopWindow id="welcome" title="welcome.sh — KoinEZ" system={system}>
        <div className="phosphor-welcome"><p className="phosphor-command"><span>koinez@home</span>:~$ ./hello --ru</p><div className="phosphor-welcome-symbol" aria-hidden="true">[РУ]</div><span className="os-eyebrow">ПОДКЛЮЧЕНО К ВАШИМ ИСТОРИЯМ</span><h1>Тот же мир.<br />Другие<br /><em>слова.</em><span className="phosphor-cursor">▌</span></h1><p>Независимые переводы инди-игр.<br />Сохраняем атмосферу. Меняем язык.</p><div className="phosphor-bootlog"><span><i>[OK]</i> каталог переводов найден</span><span><i>[OK]</i> {countByStatus('ready')} готовы к установке</span><span><i>[OK]</i> стоимость: 0 рублей</span></div><button className="os-primary-button" onClick={() => system.open('catalog')}><span>ОТКРЫТЬ КАТАЛОГ</span><ArrowRight size={17} /></button><div className="phosphor-welcome-footer">PRESS START. FEEL THE STORY.</div></div>
      </DesktopWindow>
      <DesktopCatalog variant="phosphor" system={system} onOpen={onOpen} />
      <button className="phosphor-feature-strip" onClick={() => onOpen(getGame('fooles-world'))}><span className="phosphor-feature-icon"><Disc3 size={28} strokeWidth={1} /></span><span><small>НОВЫЙ ФАЙЛ В АРХИВЕ</small><strong>Foole’s World</strong><em>Небольшая история. Теперь на русском.</em></span><ArrowUpRight size={18} /></button>
      <span className="phosphor-corner">ENGLISH INPUT.<br /><strong>RUSSIAN FEELINGS.</strong></span>
      <MinimizedRestore system={system} />
    </main>
    <footer className="phosphor-taskbar"><button aria-label="Системное меню" onClick={() => system.setMenu(!system.menu)}><Power size={13} />НАЧАЛО</button><button className={system.windows.catalog ? 'active' : ''} onClick={() => system.windows.catalog ? system.close('catalog') : system.open('catalog')}><FolderOpen size={13} />translations / {games.length}</button><span>KOINEZ SYSTEMS · EN → RU</span><span><i />БЕСПЛАТНЫЙ ДОСТУП</span></footer>
  </>
}

function ObscuraDesktop({ system, onOpen, onInfo }: DesktopProps) {
  return <>
    <header className="obscura-topbar"><button className="obscura-seal os-menu-trigger" aria-label="Системное меню" aria-expanded={system.menu} onClick={() => system.setMenu(!system.menu)}><Diamond size={20} strokeWidth={1} /><span>K</span></button><nav><button onClick={() => system.open('catalog')}>Собрание</button><button onClick={() => onInfo('help')}>Руководство</button></nav><a className="obscura-wordmark" href="#/obscura">OBSCURA<span>АРХИВ НЕРАССКАЗАННЫХ ИСТОРИЙ</span></a><div className="obscura-top-right"><span>EN / RU</span><Clock system={system} /><button aria-label="Вернуть окна на место" onClick={system.resetWindows}><Orbit size={17} strokeWidth={1} /></button></div></header>
    <main className="os-workspace obscura-workspace"><ObscuraWallpaper />
      <div className="obscura-margin-left"><span>НЕЗАВИСИМЫЕ ПЕРЕВОДЫ KOINEZ</span><i /><span>СОБРАНИЕ № 019</span></div>
      <DesktopWindow id="welcome" title="Письмо хранителя" system={system}>
        <div className="obscura-welcome"><span className="obscura-welcome-moon"><Moon size={38} strokeWidth={.7} /><Star size={11} strokeWidth={1} /></span><p className="os-eyebrow">ОТКРОЙТЕ НОВУЮ ГЛАВУ</p><h1>У каждой<br />истории<br /><em>есть голос.</em></h1><span className="obscura-ornament" aria-hidden="true">──── ◇ ────</span><p>Пусть он звучит на вашем языке.<br />Переводы игр, в которых хочется<br />остаться немного дольше.</p><button className="os-primary-button" onClick={() => system.open('catalog')}>Войти в библиотеку<ArrowRight size={17} strokeWidth={1} /></button><span className="obscura-welcome-signature">Независимые переводы KoinEZ</span></div>
      </DesktopWindow>
      <DesktopCatalog variant="obscura" system={system} onOpen={onOpen} />
      <div className="obscura-desktop-note"><span>✧</span><p>«Хорошая история заслуживает<br /><em>быть понятой.»</em></p></div>
      <Dock variant="obscura" system={system} onInfo={onInfo} />
      <div className="obscura-bottom-note"><span>ВСЕ {games.length} ИСТОРИЙ ОТКРЫТЫ ДЛЯ ВАС</span><span>EX LIBRIS · KOINEZ</span></div>
      <MinimizedRestore system={system} />
    </main>
  </>
}

function NexusDesktop({ system, onOpen, onInfo }: DesktopProps) {
  const featured = getGame('fooles-world')
  return <>
    <header className="nexus-topbar"><button className="nexus-brand os-menu-trigger" aria-label="Системное меню" aria-expanded={system.menu} onClick={() => system.setMenu(!system.menu)}><span><Crosshair size={25} strokeWidth={2} /></span><strong>NEXUS<small>KOINEZ / TRANSLATION UNIT</small></strong></button><div className="nexus-header-label"><span>СИСТЕМА ЛОКАЛИЗАЦИИ</span><strong>ВЫ В СВОЁМ МИРЕ.</strong></div><nav><button onClick={() => system.open('catalog')}>БАЗА ПЕРЕВОДОВ<ChevronRight size={13} /></button><button onClick={() => onInfo('help')}>ИНСТРУКЦИЯ<ArrowUpRight size={13} /></button></nav><Clock system={system} /><span className="nexus-header-ru">RU</span></header>
    <main className="os-workspace nexus-workspace"><NexusWallpaper />
      <Dock variant="nexus" system={system} onInfo={onInfo} />
      <DesktopWindow id="welcome" title="SYSTEM / ПОДКЛЮЧЕНИЕ" system={system}>
        <div className="nexus-welcome"><div className="nexus-welcome-tag"><i />ЛОКАЛИЗАЦИЯ АКТИВНА<span>01 / 04</span></div><h1>В РОДНОМ<br /><em>КОНТЕКСТЕ.</em></h1><p>Игры из других миров.<br />Слова из вашего.</p><button className="os-primary-button" onClick={() => system.open('catalog')}>ВЫБРАТЬ ИГРУ<ArrowUpRight size={18} /></button><span className="nexus-welcome-side" aria-hidden="true">EN → RU</span></div>
      </DesktopWindow>
      <div className="nexus-system-stats"><div><span>ПЕРЕВОДОВ В БАЗЕ</span><strong>{games.length}<small>FILES</small></strong><i /></div><div><span>ГОТОВЫ К ИГРЕ</span><strong>{countByStatus('ready')}<ShieldCheck size={20} /></strong><i /></div><div><span>ДОСТУП К АРХИВУ</span><strong>0<small>₽ / FREE</small></strong><i /></div></div>
      <DesktopCatalog variant="nexus" system={system} onOpen={onOpen} />
      <DesktopWindow id="featured" title="НОВЫЙ ОБЪЕКТ / 001" system={system}><button className="nexus-featured" onClick={() => onOpen(featured)}><div className="nexus-featured-image"><img src={asset(featured.screenshot)} alt="Foole’s World" /><span>RU<br />PATCH</span></div><div><span className="os-eyebrow">ПОСЛЕДНЕЕ ПОПОЛНЕНИЕ</span><h2>Foole’s<br />World</h2><p>Ваша следующая<br />история уже здесь.</p><span className="nexus-featured-action">ОТКРЫТЬ ФАЙЛ<ArrowUpRight size={17} /></span></div></button><div className="nexus-featured-foot"><Radio size={13} /><span>ПЕРЕВОД ГОТОВ</span><i /></div></DesktopWindow>
      <MinimizedRestore system={system} />
    </main>
    <footer className="nexus-statusbar"><span><Cpu size={13} />KOINEZ INDEPENDENT LOCALIZATION</span><button onClick={system.resetWindows}><RefreshCcw size={12} />СБРОС ОКОН</button><span><i />RU · КАНАЛ ОТКРЫТ</span></footer>
  </>
}

function MidnightDesktop({ system, onOpen, onInfo }: DesktopProps) {
  return <>
    <header className="midnight-topbar"><button className="midnight-brand os-menu-trigger" aria-label="Системное меню" aria-expanded={system.menu} onClick={() => system.setMenu(!system.menu)}><span>k.</span><strong>KoinOS</strong></button><nav><button onClick={() => system.open('catalog')}>Файлы</button><button onClick={system.resetWindows}>Окна</button><button onClick={() => onInfo('help')}>Справка</button></nav><div className="midnight-header-right"><Moon size={13} /><span>Не беспокоить</span><span className="midnight-language">RU</span><Volume2 size={14} /><Clock system={system} date /></div></header>
    <main className="os-workspace midnight-workspace"><MidnightWallpaper />
      <div className="midnight-desktop-shortcuts"><button onClick={() => system.open('catalog')}><span><FolderOpen size={34} strokeWidth={1.2} /></span>Переводы<small>{games.length} объектов</small></button><button onClick={() => onInfo('help')}><span><FileText size={30} strokeWidth={1.3} /></span>Прочти меня<small>Как установить</small></button><a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><span><HardDrive size={32} strokeWidth={1.2} /></span>GitHub<small>Исходные файлы</small></a></div>
      <DesktopWindow id="welcome" title="Заметки · для вас" system={system}><div className="midnight-welcome"><span className="midnight-welcome-icon"><Moon size={31} strokeWidth={1.2} /></span><p className="os-eyebrow">МОЖНО НИКУДА НЕ ТОРОПИТЬСЯ</p><h1>Ещё одна<br /><em>история<br />на ночь.</em></h1><p>Уютные инди. Странные миры.<br />Знакомые слова.</p><button className="os-primary-button" onClick={() => system.open('catalog')}>Найти свою игру<ArrowRight size={16} /></button><div className="midnight-welcome-footer"><span><Languages size={12} />Переводы KoinEZ</span><span>EN → RU</span></div></div></DesktopWindow>
      <DesktopCatalog variant="midnight" system={system} onOpen={onOpen} />
      <button className="midnight-feature-card" onClick={() => onOpen(getGame('missed-messages'))}><div className="midnight-feature-art"><img src={asset(getGame('missed-messages').image)} alt="" /><span><Moon size={13} />НА ЭТОТ ВЕЧЕР</span></div><div><span>missed messages.</span><small>Иногда пара слов меняет всё.</small><ArrowUpRight size={17} /></div></button>
      <Dock variant="midnight" system={system} onInfo={onInfo} />
      <span className="midnight-desktop-caption">19 маленьких дверей в другие миры.</span>
      <MinimizedRestore system={system} />
    </main>
  </>
}

export default function DarkDesktops({ variant, ...props }: { variant: DesktopVariant } & PageProps) {
  const system = useDesktopSystem(variant)
  const Desktop = { phosphor: PhosphorDesktop, obscura: ObscuraDesktop, nexus: NexusDesktop, midnight: MidnightDesktop }[variant]
  return <div className={`dark-desktop ${variant}-desktop-page`}><Desktop system={system} {...props} /><SystemMenu system={system} onInfo={props.onInfo} /></div>
}
