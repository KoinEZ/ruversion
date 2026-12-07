import { useEffect, useState } from 'react'
import { useCatalog } from '../../hooks'
import type { DesktopVariant } from '../../types'

export type WindowId = 'catalog' | 'welcome' | 'featured'

export function useDesktopSystem(variant: DesktopVariant) {
  const catalog = useCatalog()
  const [windows, setWindows] = useState<Record<WindowId, boolean>>({ catalog: true, welcome: true, featured: variant === 'nexus' })
  const [active, setActive] = useState<WindowId>('catalog')
  const [maximized, setMaximized] = useState(false)
  const [view, setView] = useState<'grid' | 'list'>(variant === 'phosphor' ? 'list' : 'grid')
  const [menu, setMenu] = useState(false)
  const [clock, setClock] = useState(new Date())
  const [resetEpoch, setResetEpoch] = useState(0)
  const [focusSearch, setFocusSearch] = useState(false)
  const [revealWindow, setRevealWindow] = useState<WindowId | null>(null)
  const open = (id: WindowId) => { setWindows(previous => ({ ...previous, [id]: true })); setActive(id); setMenu(false); setRevealWindow(id) }
  const close = (id: WindowId) => setWindows(previous => ({ ...previous, [id]: false }))
  const resetWindows = () => { setMaximized(false); setResetEpoch(value => value + 1); setWindows({ catalog: true, welcome: true, featured: variant === 'nexus' }); setActive('catalog'); setMenu(false) }

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!revealWindow) return
    if (window.matchMedia('(max-width: 760px)').matches) {
      document.querySelector<HTMLElement>(`.os-${revealWindow}-window`)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      })
    }
    setRevealWindow(null)
  }, [revealWindow, windows])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false)
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        setWindows(previous => ({ ...previous, catalog: true })); setActive('catalog'); setFocusSearch(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!focusSearch || !windows.catalog) return
    document.querySelector<HTMLInputElement>('.dark-desktop input[aria-label="Поиск игры"]')?.focus()
    setFocusSearch(false)
  }, [focusSearch, windows.catalog])

  return { catalog, windows, active, setActive, open, close, maximized, setMaximized, view, setView, menu, setMenu, clock, resetEpoch, resetWindows }
}

export type DesktopSystem = ReturnType<typeof useDesktopSystem>
