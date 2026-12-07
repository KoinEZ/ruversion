import type { DesktopSkin, Theme } from '../types'

export const desktopSkins: { id: DesktopSkin; title: string; number: string; color: string; label: string; collection: 'landscape' | 'studio' }[] = [
  { id: 'desktop-lagoon', title: 'Лагуна', number: '01', color: '#9baead', label: 'LAGOON EDITION / A LITTLE DIGITAL ESCAPE', collection: 'landscape' },
  { id: 'desktop-sakura', title: 'Сакура', number: '02', color: '#aaa5af', label: 'SAKURA EDITION / SLOW DAYS, GOOD STORIES', collection: 'landscape' },
  { id: 'desktop-dune', title: 'Дюна', number: '03', color: '#bcb19c', label: 'DUNE EDITION / STORIES UNDER THE SUN', collection: 'landscape' },
  { id: 'desktop-orbit', title: 'Орбита', number: '04', color: '#7b8791', label: 'ORBIT EDITION / YOUR NEXT WORLD IS CALLING', collection: 'landscape' },
  { id: 'desktop-bureau', title: 'Бюро', number: '05', color: '#d0d0cb', label: 'BUREAU / INDEPENDENT LOCALIZATION OFFICE', collection: 'studio' },
  { id: 'desktop-foundry', title: 'Цех', number: '06', color: '#373b3c', label: 'FOUNDRY / TRANSLATION ASSEMBLY UNIT', collection: 'studio' },
  { id: 'desktop-blueprint', title: 'Контур', number: '07', color: '#263d56', label: 'BLUEPRINT / LANGUAGE ENGINEERING DEPT.', collection: 'studio' },
  { id: 'desktop-raster', title: 'Растр', number: '08', color: '#242922', label: 'RASTER / LOCALIZATION WORKSTATION', collection: 'studio' },
]

export const isDesktopSkin = (theme: Theme): theme is DesktopSkin => desktopSkins.some(skin => skin.id === theme)
