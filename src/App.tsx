import Accueil from './hud/Accueil'
import BarreHaut from './hud/BarreHaut'
import Demo from './hud/Demo'
import EcranFin from './hud/EcranFin'
import Guide from './hud/Guide'
import LectureCarte from './hud/LectureCarte'
import Maree from './hud/Maree'
import useSons from './hud/useSons'
import LongueVue from './longuevue/LongueVue'
import Scene from './scene/Scene'
import { useJeu } from './store'
import './hud/hud.css'

export default function App() {
  const accueil = useJeu((e) => !e.commencee && e.statut === 'en-cours')
  useSons()

  return (
    <main className={`app${accueil ? ' app-accueil' : ''}`}>
      <Scene />
      <BarreHaut />
      <Guide />
      <LongueVue />
      <Maree />
      <LectureCarte />
      <EcranFin />
      <Accueil />
      <Demo />
    </main>
  )
}
