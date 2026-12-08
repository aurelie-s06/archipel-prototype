import { HEROS, POUVOIRS } from '../data'
import { useJeu } from '../store'

const DUREES = [30, 40, 45, 60]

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
        <p className="accueil-surtitre">Jeu coopératif augmenté · 2 à 4 joueurs · 30 à 45 minutes</p>
        <h1 id="accueil-titre">L'Archipel</h1>
        <p className="accueil-accroche">
          Cette nuit, le Grand Phare s'est éteint et la Brume fige l'Archipel. Quatre parias unissent leurs forces pour le rallumer avant la fin du chronomètre, en se parlant, sans jamais montrer leur écran.
        </p>

        <ul className="accueil-heros">
          {HEROS.map((h) => (
            <li key={h.id} style={{ '--couleur': h.couleur } as React.CSSProperties}>
              <span className="accueil-sceau">{h.nom[0]}</span>
              <strong>{h.nom}</strong>
              <span>{h.ile}</span>
              <span className="accueil-pouvoir">{POUVOIRS[h.id].nom}</span>
            </li>
          ))}
        </ul>

        <ol className="accueil-regles">
          <li>
            <span>I</span>
            Tout le monde joue en même temps. Chacun résout l'énigme de son île, mais ses indices sont chez les autres.
          </li>
          <li>
            <span>II</span>
            La Brume bloque vos chemins. Vos pouvoirs la dissipent, et se rechargent quand vous réussissez une énigme.
          </li>
          <li>
            <span>III</span>
            Franchissez les quatre étapes, réunissez-vous sur le Quai, encastrez les fragments et saisissez le code final.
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
