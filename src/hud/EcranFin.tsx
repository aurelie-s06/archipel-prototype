import { useEffect, useState } from 'react'
import { ETAPES, HEROS } from '../data'
import { demanderNouvellePartie } from '../reseau'
import { totalBrume, useJeu } from '../store'
import { quitterSolo, useSolo } from '../solo'
import { formater } from '../temps'

export default function EcranFin() {
  const statut = useJeu((e) => e.statut)
  const motif = useJeu((e) => e.motif)
  const restantMs = useJeu((e) => e.restantMs)
  const brume = useJeu((e) => totalBrume(e.jetons))
  const trouvees = useJeu((e) => Object.values(e.lettres).filter(Boolean).length)
  const etape = useJeu((e) => e.etape)
  const solo = useSolo((e) => e.moi !== null)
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
            ? "En réunissant vos lettres, vous avez retrouvé le mot secret et chassé l'Ombre. Les quatre îles retrouvent leur lumière."
            : `${motif ?? ''} Les quatre îles sombrent dans l'oubli… mais la lumière peut encore renaître.`}
        </p>
        <dl className="fin-bilan">
          <div>
            <dt>Temps restant</dt>
            <dd>{formater(restantMs)}</dd>
          </div>
          <div>
            <dt>Brume restante</dt>
            <dd>{brume} jetons</dd>
          </div>
          <div>
            <dt>Lettres trouvées</dt>
            <dd>
              {trouvees} / {HEROS.length * ETAPES.length}
            </dd>
          </div>
          <div>
            <dt>Étape atteinte</dt>
            <dd title={ETAPES[etape - 1]?.titre}>{Math.min(etape, ETAPES.length)} / {ETAPES.length}</dd>
          </div>
        </dl>
        <div className="fin-actions">
          <button className="principal" onClick={() => (solo ? quitterSolo() : void demanderNouvellePartie())}>
            {solo ? 'Retour au salon' : 'Nouvelle partie'}
          </button>
          <button onClick={() => setMasque(true)}>Voir la table</button>
        </div>
      </div>
    </div>
  )
}
