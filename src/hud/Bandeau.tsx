import { HEROS } from '../data'
import { useMoi, usePauseSiAbsent, useReseau } from '../reseau'
import { useJeu } from '../store'

export default function Bandeau() {
  const moi = useMoi()
  const liaison = useReseau((e) => e.liaison)
  const solo = useReseau((e) => e.suspendu)
  const places = useReseau((e) => e.places)
  const enPause = useJeu((e) => e.commencee && !e.finA && e.statut === 'en-cours')
  const enJeu = useJeu((e) => e.commencee && e.statut === 'en-cours')
  const demarrer = useJeu((e) => e.demarrer)
  usePauseSiAbsent()
  if (!moi || !enJeu) return null

  const absents = solo ? [] : HEROS.filter((h) => h.id !== moi && !places[h.id]?.present).map((h) => h.nom)
  let texte = ''
  if (!solo && liaison === 'perdue') texte = 'Connexion perdue. Nouvelle tentative en cours…'
  else if (absents.length > 0) texte = `${absents.join(' et ')} ${absents.length > 1 ? 'ont' : 'a'} perdu la connexion : la partie attend. En rouvrant le site, on retrouve sa place.`
  else if (enPause) texte = 'La partie est en pause.'
  if (!texte) return null

  return (
    <div className="bandeau" role="status">
      <p>{texte}</p>
      {enPause && (solo || liaison !== 'perdue') && absents.length === 0 && <button onClick={demarrer}>Reprendre</button>}
    </div>
  )
}
