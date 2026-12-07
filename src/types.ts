export type Status = 'ready' | 'beta' | 'partial' | 'archive'
export type DesktopVariant = 'phosphor' | 'obscura' | 'nexus' | 'midnight'
export type DesktopSkin = 'desktop-lagoon' | 'desktop-sakura' | 'desktop-dune' | 'desktop-orbit' | 'desktop-bureau' | 'desktop-foundry' | 'desktop-blueprint' | 'desktop-raster'
export type Theme = 'paper' | 'signal' | 'arcade' | 'desktop' | DesktopVariant | DesktopSkin
export interface Game {
  slug: string
  title: string
  appId: number
  genre: string
  status: Status
  version: string
  description: string
  installation: string[]
  note: string
  downloads: { label: string; url: string }[]
  image: string
  screenshot: string
  postUrl?: string
  repository: string
}
export interface PageProps {
  onOpen: (game: Game) => void
  onInfo: (type: 'help' | 'about') => void
}
