import { asset } from '../data'

const requests = [
  { appId: 362090, title: 'Siralim', image: 'siralim-icon.jpg' },
  { appId: 271820, title: 'Card City Nights', image: 'card-city-nights-icon.jpg' },
  { appId: 1055990, title: 'Erannorth Reborn', image: 'erannorth-reborn-icon.jpg' },
]

export function TranslationRequests() {
  return <ul className="translation-request-games">
    {requests.map(game => <li key={game.appId}>
      <a href={`https://store.steampowered.com/app/${game.appId}/`} target="_blank" rel="noreferrer" aria-label={`${game.title} — открыть в Steam`} title={`${game.title} — открыть в Steam`}>
        <span className="translation-request-icon"><img src={asset(`images/${game.image}`)} width={48} height={48} alt="" /><span aria-hidden="true">↗</span></span>
        <span>{game.title}</span>
      </a>
    </li>)}
  </ul>
}
