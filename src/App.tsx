import { HEROS } from './data'
import PanneauDe from './hud/PanneauDe'
import LongueVue from './longuevue/LongueVue'
import PanneauPartie from './hud/PanneauPartie'
import Scene from './scene/Scene'
import { useJeu } from './store'

export default function App() {
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)
  const statut = useJeu((e) => e.statut)
  const motif = useJeu((e) => e.motif)
  const longueVue = useJeu((e) => e.longueVue)
  const ouvrirLongueVue = useJeu((e) => e.ouvrirLongueVue)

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
      <LongueVue />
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
        <div className="lv-lanceur" role="group" aria-label="Longue-vue">
          <span>Longue-vue</span>
          {HEROS.map((h) => (
            <button
              key={h.id}
              className={longueVue === h.id ? 'actif' : ''}
              style={{ '--couleur': h.couleur } as React.CSSProperties}
              onClick={() => ouvrirLongueVue(longueVue === h.id ? null : h.id)}
            >
              {h.nom}
            </button>
          ))}
        </div>
        <p className="aide">Glisser une pièce pour la déplacer · cliquer une carte pour la retourner · glisser le fond pour tourner</p>
      </div>
    </main>
  )
}
