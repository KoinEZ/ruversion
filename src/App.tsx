import { useState } from 'react'
import Desktop from './pages/Desktop'
import { Details } from './components/Details'
import { useTheme } from './hooks'
import type { Game } from './types'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [selected, setSelected] = useState<Game | null>(null)
  const [info, setInfo] = useState<'help' | 'about' | null>(null)
  const pageProps = { onOpen: (game: Game) => { setInfo(null); setSelected(game) }, onInfo: (type: 'help' | 'about') => { setSelected(null); setInfo(type) } }
  return <div className="app theme-desktop-blueprint" data-theme={theme}><a className="skip-link" href="#main-content">Перейти к содержимому</a><div id="main-content"><Desktop {...pageProps} theme={theme} onToggleTheme={toggleTheme} /></div>{(selected || info) && <Details key={selected?.slug || info} game={selected} info={info} onClose={() => { setSelected(null); setInfo(null) }} />}</div>
}
