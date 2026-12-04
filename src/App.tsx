import { HEROS } from './data'
import Accueil from './hud/Accueil'
import BandeauTour from './hud/BandeauTour'
import BoutonSon from './hud/BoutonSon'
import EcranFin from './hud/EcranFin'
import PanneauDe from './hud/PanneauDe'
import useSons from './hud/useSons'
import LongueVue from './longuevue/LongueVue'
import PanneauPartie from './hud/PanneauPartie'
import Scene from './scene/Scene'
import { herosActif, useJeu } from './store'
import './hud/tour.css'

export default function App() {
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)
  const longueVue = useJeu((e) => e.longueVue)
  useSons()
  const ouvrirLongueVue = useJeu((e) => e.ouvrirLongueVue)
  const actif = useJeu(herosActif)
  const accueil = useJeu((e) => !e.commencee && e.statut === 'en-cours')

  return (
    <main className={`app${accueil ? ' app-accueil' : ''}`}>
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
      <BandeauTour />
      <LongueVue />
      <EcranFin />
      <Accueil />
      <div className="hud-bas">
        <button onClick={() => choisirVue(vue === 'dessus' ? 'table' : 'dessus')}>
          {vue === 'dessus' ? 'Vue de la table' : 'Vue du dessus'}
        </button>
        <BoutonSon />
        <div className="lv-lanceur" role="group" aria-label="Longue-vue">
          <span>Longue-vue</span>
          {HEROS.map((h) => (
            <button
              key={h.id}
              className={`${longueVue === h.id ? 'actif' : ''}${actif === h.id ? ' a-son-tour' : ''}`}
              title={actif === h.id ? `${h.nom} joue` : undefined}
              style={{ '--couleur': h.couleur } as React.CSSProperties}
              onClick={() => ouvrirLongueVue(longueVue === h.id ? null : h.id)}
            >
              {h.nom}
            </button>
          ))}
        </div>
        <p className="aide">Glisser sa figurine pour la déplacer · cliquer une carte pour la retourner · glisser le fond pour tourner</p>
      </div>
    </main>
  )
}
