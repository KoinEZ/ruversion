import { useRef, useState, useEffect, type PointerEvent, type ReactNode } from 'react'
import { Minus, Square, X, Maximize2, FileArchive, Sparkles, Radio } from 'lucide-react'
import type { DesktopSystem, WindowId } from './useDesktopSystem'

export default function DesktopWindow({ id, title, children, system, className = '' }: { id: WindowId; title: string; children: ReactNode; system: DesktopSystem; className?: string }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)
  const maximized = id === 'catalog' && system.maximized
  useEffect(() => { setOffset({ x: 0, y: 0 }) }, [system.resetEpoch, maximized])
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || maximized || (event.target as HTMLElement).closest('button') || innerWidth <= 760) return
    start.current = { x: event.clientX, y: event.clientY, offsetX: offset.x, offsetY: offset.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!start.current) return
    const bounds = event.currentTarget.parentElement!.getBoundingClientRect()
    const originLeft = bounds.left - offset.x
    const originTop = bounds.top - offset.y
    setOffset({
      x: Math.max(12 - originLeft, Math.min(innerWidth - originLeft - bounds.width - 12, start.current.offsetX + event.clientX - start.current.x)),
      y: Math.max(55 - originTop, Math.min(innerHeight - originTop - 155, start.current.offsetY + event.clientY - start.current.y)),
    })
  }
  const Icon = id === 'catalog' ? FileArchive : id === 'welcome' ? Sparkles : Radio
  const windowName = id === 'catalog' ? 'каталог' : id === 'welcome' ? 'приветствие' : 'новый перевод'
  if (!system.windows[id]) return null
  return <section
    className={`os-window os-${id}-window ${system.active === id ? 'os-window-active' : ''} ${maximized ? 'os-maximized' : ''} ${className}`}
    style={{ transform: maximized ? undefined : `translate(${offset.x}px, ${offset.y}px)`, zIndex: maximized ? 45 : system.active === id ? 25 : id === 'catalog' ? 20 : 15 }}
    onPointerDown={() => system.setActive(id)}
    onFocus={() => system.setActive(id)}
    aria-label={title}
  >
    <header className="os-window-title" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => { start.current = null }} onPointerCancel={() => { start.current = null }}>
      <span className="os-window-title-icon"><Icon size={14} /></span><span className="os-window-name">{title}</span><span className="os-title-decoration" aria-hidden="true" />
      <div className="os-window-buttons">
        <button className="os-window-minimize" aria-label={`Свернуть ${windowName}`} onClick={() => system.close(id)}><Minus size={13} /></button>
        {id === 'catalog' && <button className="os-window-maximize" aria-label={maximized ? 'Восстановить размер каталога' : 'Развернуть каталог'} onClick={() => system.setMaximized(!system.maximized)}>{maximized ? <Square size={10} /> : <Maximize2 size={11} />}</button>}
        <button className="os-window-close" aria-label={`Закрыть ${windowName}`} onClick={() => system.close(id)}><X size={13} /></button>
      </div>
    </header>
    {children}
  </section>
}
