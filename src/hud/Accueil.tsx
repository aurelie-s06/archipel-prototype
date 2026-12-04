import { HEROS } from '../data'
import { useJeu } from '../store'

const DUREES = [30, 40, 50, 60]

export default function Accueil() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const dureeMin = useJeu((e) => e.dureeMin)
  const changerDuree = useJeu((e) => e.changerDuree)
  const lancerPartie = useJeu((e) => e.lancerPartie)

  if (commencee || statut !== 'en-cours') return null

  return (
    <div className="accueil" role="dialog" aria-modal="true" aria-labelledby="accueil-titre">
      <div className="accueil-contenu">
        <p className="accueil-surtitre">Un jeu coopératif · 2 à 4 gardiens · environ 40 minutes</p>
        <h1 id="accueil-titre">L'Archipel</h1>
        <p className="accueil-accroche">
          La brume de l'Ombre recouvre les îles. Rallumez le Grand Phare avant qu'elle n'engloutisse tout, en vous parlant, sans jamais montrer votre écran.
        </p>

        <ul className="accueil-heros">
          {HEROS.map((h) => (
            <li key={h.id} style={{ '--couleur': h.couleur } as React.CSSProperties}>
              <span className="accueil-sceau">{h.nom[0]}</span>
              <strong>{h.nom}</strong>
              <span>{h.ile}</span>
            </li>
          ))}
        </ul>

        <ol className="accueil-regles">
          <li>
            <span>I</span>
            Chaque héros joue à son tour : il déplace sa figurine et explore son île avec la longue-vue.
          </li>
          <li>
            <span>II</span>
            Quand les quatre ont joué, l'Ombre se réveille : la brume tombe et le dé déclenche un événement.
          </li>
          <li>
            <span>III</span>
            Résolvez ensemble les énigmes des quatre étapes pour rallumer le phare.
          </li>
        </ol>

        <div className="accueil-duree" role="radiogroup" aria-label="Durée de la partie">
          <span>Durée</span>
          {DUREES.map((d) => (
            <button key={d} role="radio" aria-checked={dureeMin === d} className={dureeMin === d ? 'actif' : ''} onClick={() => changerDuree(d)}>
              {d} min
            </button>
          ))}
        </div>

        <button className="accueil-lancer" onClick={lancerPartie} autoFocus>
          Lancer la partie
        </button>
      </div>
    </div>
  )
}
