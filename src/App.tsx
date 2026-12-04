import PanneauDe from './hud/PanneauDe'
import PanneauPartie from './hud/PanneauPartie'
import Scene from './scene/Scene'
import { useJeu } from './store'

export default function App() {
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)
  const statut = useJeu((e) => e.statut)
  const motif = useJeu((e) => e.motif)

  return (
    <main className="app">
      <Scene />
      <div className="hud-colonnes">
        <div className="hud-colonne">
          <header className="titre">
            <p className="surtitre">Prototype · SAÉ 5</p>
            <h1>L'Archipel</h1>
          </header>
          <PanneauPartie />
        </div>
        <div className="hud-colonne">
          <PanneauDe />
        </div>
      </div>
      {statut !== 'en-cours' && (
        <div className={`bandeau bandeau-${statut}`} role="status">
          <strong>{statut === 'victoire' ? 'Victoire' : 'Défaite'}</strong>
          <span>{motif}</span>
        </div>
      )}
      <div className="hud-bas">
        <button onClick={() => choisirVue(vue === 'dessus' ? 'table' : 'dessus')}>
          {vue === 'dessus' ? 'Vue de la table' : 'Vue du dessus'}
        </button>
        <p className="aide">Glisser une pièce pour la déplacer · cliquer une carte pour la retourner · jeton lâché hors du plateau : retour à la réserve · glisser le fond pour tourner</p>
      </div>
    </main>
  )
}
