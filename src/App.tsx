import Scene from './scene/Scene'
import { useJeu } from './store'

export default function App() {
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)

  return (
    <main className="app">
      <Scene />
      <header className="hud hud-haut">
        <div className="titre">
          <p className="surtitre">Prototype · SAÉ 5</p>
          <h1>L'Archipel</h1>
        </div>
      </header>
      <div className="hud hud-bas">
        <button onClick={() => choisirVue(vue === 'dessus' ? 'table' : 'dessus')}>
          {vue === 'dessus' ? 'Vue de la table' : 'Vue du dessus'}
        </button>
        <p className="aide">Glisser pour tourner · molette ou pincer pour zoomer · clic droit ou deux doigts pour déplacer</p>
      </div>
    </main>
  )
}
