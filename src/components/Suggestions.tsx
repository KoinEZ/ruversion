import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, Check, Gamepad2, LoaderCircle, Search, Send } from 'lucide-react'
import { games } from '../data'
import type { Game } from '../types'
import './suggestions.css'

interface SteamMatch {
  appId: number
  name: string
  image: string
}

interface SteamGame extends SteamMatch {
  genres: string[]
  developers: string[]
  publishers: string[]
  releaseDate: string
  steamUrl: string
}

const apiBase = (import.meta.env.VITE_SUGGESTIONS_API_URL || '').replace(/\/$/, '')
const available = import.meta.env.DEV || Boolean(apiBase)

async function request<T>(route: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBase}/api/${route}`, {
    ...options,
    signal: options.signal ? AbortSignal.any([options.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  })
  const data = await response.json().catch(() => { throw new Error('Сервис предложений сейчас недоступен. Попробуйте позже.') })
  if (!response.ok) throw new Error(data.error || 'Не удалось выполнить запрос. Попробуйте ещё раз.')
  return data
}

export function Suggestions({ onOpen }: { onOpen: (game: Game) => void }) {
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<SteamMatch[]>([])
  const [candidate, setCandidate] = useState<SteamMatch | null>(null)
  const [selected, setSelected] = useState<SteamGame | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [active, setActive] = useState(-1)
  const [searching, setSearching] = useState(false)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState('')
  const [error, setError] = useState('')
  const [website, setWebsite] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const translated = games.find(game => game.appId === selected?.appId)

  useEffect(() => {
    const controller = new AbortController()
    if (!available || query.trim().length < 2 || candidate) {
      setSearching(false)
      setMatches([])
      return () => controller.abort()
    }
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const data = await request<{ items: SteamMatch[] }>(`steam/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        if (controller.signal.aborted) return
        setMatches(data.items)
        setActive(-1)
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Steam сейчас недоступен. Попробуйте позже.')
      } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 350)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query, candidate])

  useEffect(() => {
    if (!candidate) { setLoadingDetails(false); return }
    const controller = new AbortController()
    setLoadingDetails(true)
    request<{ game: SteamGame }>(`steam/apps/${candidate.appId}`, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setSelected(data.game) })
      .catch(failure => { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Не удалось загрузить сведения об игре.') })
      .finally(() => { if (!controller.signal.aborted) setLoadingDetails(false) })
    return () => controller.abort()
  }, [candidate])

  function choose(match: SteamMatch) {
    setCandidate(match)
    setQuery(match.name)
    setSelected(null)
    setExpanded(false)
    setError('')
    setSent('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault()
      event.stopPropagation()
      setExpanded(false)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setExpanded(true)
      setActive(index => matches.length ? index < 0 ? (event.key === 'ArrowDown' ? 0 : matches.length - 1) : (index + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length : -1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (expanded && matches[active]) choose(matches[active])
    }
  }

  async function submit() {
    if (!selected || sending || sent || translated) return
    setSending(true)
    setError('')
    try {
      const result = await request<{ alreadySuggested: boolean }>('suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId: selected.appId, website }),
      })
      setSent(result.alreadySuggested ? 'Эту игру уже предложили. Я её вижу!' : 'Спасибо! Предложение сохранено.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Не удалось отправить предложение. Попробуйте ещё раз.')
    } finally {
      setSending(false)
    }
  }

  return <div className="suggestion-content">
    <p className="suggestion-kicker">СЛЕДУЮЩИЙ ПЕРЕВОД</p>
    <h1>Какую игру<br />перевести?</h1>
    <p className="suggestion-intro">Выберите игру в Steam и предложите её для перевода.</p>
    <div className="suggestion-picker" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false) }}>
      <label htmlFor="steam-game-search">Игра в Steam</label>
      <div className="suggestion-input">
        <Search size={15} />
        <input ref={input} id="steam-game-search" type="text" role="combobox" autoComplete="off" spellCheck={false}
          placeholder="Начните вводить название…" value={query} maxLength={80} disabled={!available || sending}
          aria-expanded={expanded && query.trim().length >= 2 && !candidate} aria-autocomplete="list" aria-controls="steam-game-results"
          aria-activedescendant={expanded && active >= 0 && matches[active] ? `steam-option-${matches[active].appId}` : undefined}
          onFocus={() => { if (!candidate) setExpanded(true) }} onKeyDown={onKeyDown}
          onChange={event => { setQuery(event.target.value); setCandidate(null); setSelected(null); setLoadingDetails(false); setMatches([]); setActive(-1); setExpanded(true); setError(''); setSent('') }} />
        {searching && <LoaderCircle size={14} className="suggestion-spinner" aria-label="Поиск" />}
      </div>
      {expanded && query.trim().length >= 2 && !candidate && <div className="suggestion-dropdown">
        {searching ? <p role="status">Ищу в Steam…</p> : error ? <p role="status">Поиск временно недоступен.</p> : matches.length === 0 ? <p role="status">Ничего не найдено. Попробуйте другое название.</p> : null}
        <ul id="steam-game-results" role="listbox" aria-label="Результаты поиска Steam">
          {matches.map((match, index) => <li key={match.appId} id={`steam-option-${match.appId}`} role="option" aria-selected={active === index}
            onMouseDown={event => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => choose(match)}>
            {match.image && <img src={match.image} alt="" />}<span>{match.name}</span>
          </li>)}
        </ul>
      </div>}
    </div>
    {!available && <p className="suggestion-message" role="status">Предложения временно недоступны. Попробуйте позже.</p>}
    {loadingDetails && <div className="suggestion-placeholder" role="status"><LoaderCircle size={25} className="suggestion-spinner" /><span>Загружаю сведения об игре…</span></div>}
    {selected && <div className="suggestion-game">
      {selected.image && <img className="suggestion-cover" src={selected.image} alt={selected.name} />}
      <h2>{selected.name}</h2>
      <p className="suggestion-genres">{selected.genres.join(' · ') || 'Жанр не указан в Steam'}</p>
      <dl><div><dt>Разработчик</dt><dd>{selected.developers.join(', ') || 'Не указан'}</dd></div><div><dt>Выход</dt><dd>{selected.releaseDate || 'Дата не объявлена'}</dd></div></dl>
      <a href={selected.steamUrl} target="_blank" rel="noreferrer">Страница в Steam<ArrowUpRight size={12} /></a>
    </div>}
    {!selected && !loadingDetails && !error && <div className="suggestion-placeholder"><Gamepad2 size={29} strokeWidth={1.3} /><span>Название, жанры и сведения<br />об игре появятся здесь.</span></div>}
    {translated && <p className="suggestion-message">Мой перевод этой игры уже есть. <button onClick={() => onOpen(translated)}>Открыть в архиве<ArrowUpRight size={12} /></button></p>}
    {error && <p className="suggestion-message suggestion-error" role="alert">{error}</p>}
    <div className="suggestion-honeypot" aria-hidden="true"><label>Ваш сайт<input type="text" name="website" value={website} onChange={event => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" /></label></div>
    {sent ? <p className="suggestion-success" role="status"><Check size={17} />{sent}</p> : <button type="button" className="retro-button suggestion-submit" onClick={submit} disabled={!available || !selected || Boolean(translated) || loadingDetails || sending}>
      {sending ? <LoaderCircle size={15} className="suggestion-spinner" /> : <Send size={15} />}{sending ? 'Отправляю…' : 'Предложить игру'}
    </button>}
    <p className="suggestion-footnote">Без регистрации. Предложение не гарантирует перевод.</p>
  </div>
}
