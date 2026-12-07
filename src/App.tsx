import { useEffect, useState } from 'react'
import Paper from './pages/Paper'
import Signal from './pages/Signal'
import Arcade from './pages/Arcade'
import Desktop from './pages/Desktop'
import DarkDesktops from './pages/desktops/DarkDesktops'
import { VersionSwitcher } from './components/Shared'
import { Details } from './components/Details'
import { desktopSkins, isDesktopSkin } from './data/desktopSkins'
import type { DesktopVariant, Game, Theme } from './types'

const desktopVariants: DesktopVariant[] = ['phosphor', 'obscura', 'nexus', 'midnight']

function readTheme(): Theme {
  const hash = window.location.hash.replace(/^#\/?/, '').replace(/-catalog$/, '')
  return (['paper', 'signal', 'arcade', 'desktop', ...desktopVariants, ...desktopSkins.map(skin => skin.id)] as Theme[]).includes(hash as Theme) ? hash as Theme : 'desktop-bureau'
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [selected, setSelected] = useState<Game | null>(null)
  const [info, setInfo] = useState<'help' | 'about' | null>(null)
  useEffect(() => {
    const onHashChange = () => {
      if (!window.location.hash.startsWith('#/')) return
      setTheme(readTheme()); setSelected(null); setInfo(null)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const names = { paper: 'Бумага', signal: 'Сигнал', arcade: 'Плакат', desktop: 'KoinOS 98', phosphor: 'Фосфор', obscura: 'Обскура', nexus: 'Нексус', midnight: 'Полночь' }
    const skin = desktopSkins.find(skin => skin.id === theme)
    document.title = `KoinEZ — ${skin ? `KoinOS 98 · ${skin.title}` : names[theme as keyof typeof names]} / русификаторы игр`
    const colors = { paper: '#f3f1e9', signal: '#0a1411', arcade: '#b5a0ef', desktop: '#b4b8d4', phosphor: '#11110d', obscura: '#151014', nexus: '#141619', midnight: '#101523' }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', skin?.color ?? colors[theme as keyof typeof colors])
  }, [theme])
  const Page = { paper: Paper, signal: Signal, arcade: Arcade, desktop: Desktop }[theme as 'paper' | 'signal' | 'arcade' | 'desktop']
  const pageProps = { onOpen: (game: Game) => { setInfo(null); setSelected(game) }, onInfo: (type: 'help' | 'about') => { setSelected(null); setInfo(type) } }
  return <div className={`app theme-${theme}${isDesktopSkin(theme) ? ' theme-retro' : ''}`}><a className="skip-link" href="#main-content">Перейти к содержимому</a><div id="main-content">{isDesktopSkin(theme) ? <Desktop key={theme} skin={theme} {...pageProps} /> : desktopVariants.includes(theme as DesktopVariant) ? <DarkDesktops key={theme} variant={theme as DesktopVariant} {...pageProps} /> : <Page key={theme} {...pageProps} />}</div><VersionSwitcher theme={theme} />{(selected || info) && <Details key={selected?.slug || info} game={selected} info={info} onClose={() => { setSelected(null); setInfo(null) }} />}</div>
}
