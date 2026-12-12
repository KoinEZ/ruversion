import { useEffect, useRef } from 'react'
import { ArrowDownToLine, ArrowUpRight, X, FolderOpen, Info, Github, Newspaper, Check } from 'lucide-react'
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
  return <dialog ref={ref} className={`detail-dialog ${game ? '' : 'info-dialog'}`} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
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
    </> : <div className="info-content"><span className="info-symbol">{info === 'help' ? <FolderOpen size={38} /> : <Info size={38} />}</span><p className="eyebrow">{info === 'help' ? 'СПРАВКА' : 'О ПРОЕКТЕ'}</p><h2 id="dialog-title">{info === 'help' ? 'Всё гениальное просто' : 'У хороших игр нет границ.'}</h2>{info === 'help' ? <><p>Способ установки зависит от игры, он указан в карточке каждого перевода. Русификаторы могут некорректно работать на неподходящих версиях игры</p><ol className="help-steps"><li><span>01</span><div><h3>Выберите игру</h3><p>Проверьте статус перевода и совместимую версию.</p></div></li><li><span>02</span><div><h3>Скачайте архив</h3><p>По ссылкам вы скачаете мои оригинальные файлы с GitHub.</p></div></li><li><span>03</span><div><h3>Следуйте инструкции</h3><p>Перед заменой сохраните копию оригинальных файлов. Для некоторых игр нужно запустить установщик или выбрать русский язык в настройках.</p></div></li></ol><div className="detail-note"><Info size={18} /><p>Если после обновления игры перевод пропал, проверьте совместимость в моём репозитории.</p></div></> : <><p>Я KoinEZ. Здесь собраны мои переводы игр: от маленьких инди-историй до хорроров и карточных стратегий.</p><p>Все мои русификаторы бесплатны и предназначены для личного некоммерческого использования. Способ перевода и технические ограничения я указываю в каждом проекте.</p><p>Нашли ошибку? Напишите мне в Issues репозитория нужной игры — ссылка есть в каждой карточке.</p><div className="about-points"><span><Check size={16} />Мои оригинальные файлы на GitHub</span><span><Check size={16} />Без регистрации и оплаты</span></div><a className="download-link" href="https://boosty.to/koinez" target="_blank" rel="noreferrer"><Newspaper size={20} /><strong>Читать меня на Boosty</strong><ArrowUpRight size={18} /></a></>}</div>}
  </dialog>
}
