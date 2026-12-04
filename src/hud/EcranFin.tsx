import { useEffect, useState } from 'react'
import { BRUME_MAX, ETAPES } from '../data'
import { totalBrume, useJeu } from '../store'
import { formater } from '../temps'

export default function EcranFin() {
  const statut = useJeu((e) => e.statut)
  const motif = useJeu((e) => e.motif)
  const restantMs = useJeu((e) => e.restantMs)
  const brume = useJeu((e) => totalBrume(e.jetons))
  const resolues = useJeu((e) => Object.values(e.resolues).filter(Boolean).length)
  const etape = useJeu((e) => e.etape)
  const nouvellePartie = useJeu((e) => e.nouvellePartie)
  const [masque, setMasque] = useState(false)

  useEffect(() => setMasque(false), [statut])

  if (statut === 'en-cours') return null
  const victoire = statut === 'victoire'

  if (masque) {
    return (
      <button className={`fin-rappel fin-rappel-${statut}`} onClick={() => setMasque(false)}>
        {victoire ? 'Victoire' : 'Défaite'} · revoir le bilan
      </button>
    )
  }

  return (
    <div className={`fin fin-${statut}`} role="dialog" aria-modal="true" aria-labelledby="fin-titre">
      <div className="fin-voile" />
      <div className="fin-carte">
        <p className="fin-surtitre">{victoire ? 'Victoire' : 'Défaite'}</p>
        <h2 id="fin-titre">{victoire ? 'Le Grand Phare brille à nouveau' : "La brume a englouti l'Archipel"}</h2>
        <p className="fin-texte">
          {victoire
            ? "En unissant vos pouvoirs et vos mots de lumière, vous avez chassé l'Ombre. Les quatre îles retrouvent leur lumière."
            : `${motif ?? ''} Les quatre îles sombrent dans l'oubli… mais la lumière peut encore renaître.`}
        </p>
        <dl className="fin-bilan">
          <div>
            <dt>Temps restant</dt>
            <dd>{formater(restantMs)}</dd>
          </div>
          <div>
            <dt>Brume</dt>
            <dd>
              {brume} / {BRUME_MAX}
            </dd>
          </div>
          <div>
            <dt>Énigmes résolues</dt>
            <dd>{resolues} / 16</dd>
          </div>
          <div>
            <dt>Étape atteinte</dt>
            <dd title={ETAPES[etape - 1]?.titre}>{etape} / 4</dd>
          </div>
        </dl>
        <div className="fin-actions">
          <button className="principal" onClick={nouvellePartie}>
            Nouvelle partie
          </button>
          <button onClick={() => setMasque(true)}>Voir la table</button>
        </div>
      </div>
    </div>
  )
}
