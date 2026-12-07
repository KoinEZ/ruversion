export type Status = 'ready' | 'beta' | 'partial' | 'archive'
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
