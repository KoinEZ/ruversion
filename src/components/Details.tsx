import { useEffect, useRef } from 'react'
import { ArrowDownToLine, ArrowUpRight, X, FolderOpen, Info, Github, Gamepad2, MessageSquare, Newspaper } from 'lucide-react'
import { asset } from '../data'
import { StatusBadge } from './Shared'
import type { Game } from '../types'

export function Details({ game, info, onClose }: { game: Game | null; info: 'help' | 'about' | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    ref.current?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; previousFocus?.focus() }
  }, [])
  return <dialog ref={ref} className={`detail-dialog ${game ? '' : 'info-dialog'}${info === 'about' ? ' about-dialog' : ''}`} aria-labelledby={info === 'about' ? undefined : 'dialog-title'} aria-label={info === 'about' ? 'О проекте' : undefined} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <button className="dialog-close" onClick={onClose} aria-label="Закрыть"><X size={21} /></button>
    {game ? <>
      <div className="detail-cover"><img src={asset(game.screenshot)} alt={`Кадр из ${game.title}`} /><span className="detail-cover-caption">KOINEZ / РУССКИЙ ПЕРЕВОД</span></div>
      <div className="detail-content"><div className="detail-eyebrow"><StatusBadge status={game.status} /><span>{game.genre}{game.version ? ` / v${game.version}` : ''}</span></div>
        <h2 id="dialog-title">{game.title}</h2><p className="detail-description">{game.description}</p>
        {game.note && <div className="detail-note"><Info size={18} /><p>{game.note}</p></div>}
        <section className="detail-install"><h3><FolderOpen size={19} />Установка</h3>{game.installation.length > 0 ? <ol>{game.installation.map(step => <li key={step}>{step}</li>)}</ol> : <p>Подробности ищите в <a href={game.repository + '#readme'} target="_blank" rel="noreferrer">README проекта <ArrowUpRight size={12} /></a> и публикации о переводе.</p>}</section>
        <div className="download-list">{game.downloads.map((download, index) => <a key={download.url} className={`download-link ${index > 0 ? 'alternate-download' : ''}`} href={download.url} target="_blank" rel="noreferrer"><ArrowDownToLine size={20} /><span><strong>{index === 0 ? 'Скачать русификатор' : 'Другой вариант'}</strong><small>{download.label}</small></span><ArrowUpRight size={18} /></a>)}{!game.downloads.length && <a className="download-link" href={game.repository} target="_blank" rel="noreferrer"><Github size={20} /><span><strong>Открыть репозиторий</strong><small>Файлы для скачивания не опубликованы</small></span><ArrowUpRight size={18} /></a>}</div>
        <div className="detail-links"><a href={game.repository} target="_blank" rel="noreferrer"><Github size={15} />Исходная страница<ArrowUpRight size={13} /></a>{game.postUrl && <a href={game.postUrl} target="_blank" rel="noreferrer">Публикация о переводе<ArrowUpRight size={13} /></a>}<a href={`https://store.steampowered.com/app/${game.appId}/`} target="_blank" rel="noreferrer">Игра в Steam<ArrowUpRight size={13} /></a></div>
      </div>
    </> : info === 'help' ? <div className="info-content">
      <span className="info-symbol"><FolderOpen size={38} /></span>
      <p className="eyebrow">СПРАВКА</p>
      <h2 id="dialog-title">Всё гениальное просто</h2>
      <p>Способ установки зависит от игры, он указан в карточке каждого перевода. Русификаторы могут некорректно работать на неподходящих версиях игры</p>
      <ol className="help-steps"><li><span>01</span><div><h3>Выберите игру</h3><p>Проверьте статус перевода и совместимую версию.</p></div></li><li><span>02</span><div><h3>Скачайте архив</h3><p>По ссылкам вы скачаете мои оригинальные файлы с GitHub.</p></div></li><li><span>03</span><div><h3>Следуйте инструкции</h3><p>Перед заменой сохраните копию оригинальных файлов. Для некоторых игр нужно запустить установщик или выбрать русский язык в настройках.</p></div></li></ol>
      <div className="detail-note"><Info size={18} /><p>Если после обновления игры перевод пропал, проверьте совместимость в моём репозитории.</p></div>
    </div> : <div className="about-content">
      <div className="about-label"><Info size={15} aria-hidden="true" /><span className="eyebrow">О ПРОЕКТЕ</span></div>
      <div className="about-letter">
        <p className="about-intro">Привет, я <strong>KoinEZ.</strong></p>
        <p>В свободное время перевожу инди-игры на русский язык.</p>
        <p>Не гонюсь за идеальным качеством — могу допускать ошибки и не всегда адаптирую текстуры, но вот такой уж я, сорян.</p>
      </div>
      <div className="about-invitation"><MessageSquare size={21} aria-hidden="true" /><p>Сайт, по сути, создан как предложка для переводов, поэтому жду ваших идей для будущих русификаторов.</p></div>
      <nav className="about-links" aria-label="Страницы KoinEZ">
        <a href="https://github.com/KoinEZ" target="_blank" rel="noreferrer"><Github size={21} aria-hidden="true" /><span>GitHub</span><ArrowUpRight size={14} aria-hidden="true" /></a>
        <a href="https://steamcommunity.com/id/k-o-i-n/" target="_blank" rel="noreferrer"><Gamepad2 size={21} aria-hidden="true" /><span>Steam</span><ArrowUpRight size={14} aria-hidden="true" /></a>
        <a href="https://boosty.to/koinez" target="_blank" rel="noreferrer"><Newspaper size={21} aria-hidden="true" /><span>Boosty</span><ArrowUpRight size={14} aria-hidden="true" /></a>
      </nav>
    </div>}
  </dialog>
}
