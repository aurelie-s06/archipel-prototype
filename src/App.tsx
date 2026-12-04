import { BRUME_MAX } from './data'
import Scene from './scene/Scene'
import { totalBrume, useJeu } from './store'

export default function App() {
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)
  const brume = useJeu((e) => totalBrume(e.jetons))
  const remettreEnPlace = useJeu((e) => e.remettreEnPlace)

  function reinitialiser() {
    if (window.confirm('Remettre les figurines sur leur case de départ et les jetons brume dans la réserve ?')) remettreEnPlace()
  }

  return (
    <main className="app">
      <Scene />
      <header className="hud hud-haut">
        <div className="titre">
          <p className="surtitre">Prototype · SAÉ 5</p>
          <h1>L'Archipel</h1>
        </div>
        <div className="compteur" aria-live="polite">
          <span className="compteur-libelle">Brume</span>
          <span className="compteur-valeur">
            {brume}
            <small> / {BRUME_MAX}</small>
          </span>
        </div>
      </header>
      <div className="hud hud-bas">
        <button onClick={() => choisirVue(vue === 'dessus' ? 'table' : 'dessus')}>
          {vue === 'dessus' ? 'Vue de la table' : 'Vue du dessus'}
        </button>
        <button className="discret" onClick={reinitialiser}>
          Remettre en place
        </button>
        <p className="aide">
          Glisser une figurine ou un jeton pour le déplacer · jeton lâché hors du plateau : retour à la réserve · glisser le fond pour tourner
        </p>
      </div>
    </main>
  )
}
