import Accueil from './hud/Accueil'
import Bandeau from './hud/Bandeau'
import Allies from './hud/Allies'
import BarreHaut from './hud/BarreHaut'
import EcranFin from './hud/EcranFin'
import Guide from './hud/Guide'
import LectureCarte from './hud/LectureCarte'
import Main from './hud/Main'
import Tirage from './hud/Tirage'
import useSons from './hud/useSons'
import LongueVue from './longuevue/LongueVue'
import Scene from './scene/Scene'
import { useReseau } from './reseau'
import { useJeu } from './store'
import './hud/hud.css'

export default function App() {
  const jeu = useJeu((e) => e.commencee)
  const assis = useReseau((e) => e.suspendu || (e.moi !== null && e.commencee))
  const accueil = !jeu || !assis
  useSons()

  return (
    <main className={`app${accueil ? ' app-accueil' : ''}`}>
      <Scene />
      <BarreHaut />
      <Guide />
      <Main />
      <Bandeau />
      <Allies />
      <LongueVue />
      <Tirage />
      <LectureCarte />
      <EcranFin />
      <Accueil />
    </main>
  )
}
