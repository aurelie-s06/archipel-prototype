import { useEffect, useState } from 'react'
import { HEROS } from '../data'
import { EMPLACEMENTS } from '../plateau'
import { DELAI_POSE, ecoule, useJeu } from '../store'

export default function Maree() {
  const maree = useJeu((e) => e.maree)
  const finA = useJeu((e) => e.finA)
  const restantMs = useJeu((e) => e.restantMs)
  const dureeMin = useJeu((e) => e.dureeMin)
  const mareeAuto = useJeu((e) => e.mareeAuto)
  const poserMaree = useJeu((e) => e.poserMaree)
  const figurines = useJeu((e) => e.figurines)
  const [maintenant, setMaintenant] = useState(Date.now)

  useEffect(() => {
    if (!maree || !finA) return
    const id = setInterval(() => setMaintenant(Date.now()), 200)
    return () => clearInterval(id)
  }, [maree, finA])

  if (!maree) return null
  const heros = HEROS.find((h) => h.id === maree.heros)!
  const lieu = EMPLACEMENTS[maree.cible]
  const reste = Math.max(0, DELAI_POSE - (ecoule({ dureeMin, finA, restantMs }, maintenant) - maree.tireA))
  const pieges = HEROS.filter((h) => figurines[h.id] === maree.cible)

  return (
    <aside className="maree" role="alert" style={{ '--couleur': heros.couleur } as React.CSSProperties}>
      <p className="maree-tete">
        <span>Marée de l'Ombre</span>
        <span>Carte de {heros.nom}</span>
      </p>
      <p className="maree-texte">
        {maree.texte} <strong>{lieu.nom}</strong>.
      </p>
      {pieges.length > 0 && <p className="maree-piege">{pieges.map((h) => h.nom).join(' et ')} y sera pris dans la brume.</p>}
      <p className="maree-consigne">{heros.nom} pose un jeton de la réserve sur la case entourée de violet.</p>
      {mareeAuto && (
        <div className="maree-barre" aria-label={`${Math.ceil(reste / 1000)} secondes`}>
          <span style={{ width: `${(reste / DELAI_POSE) * 100}%` }} />
        </div>
      )}
      <button onClick={() => poserMaree()}>Jeton posé</button>
    </aside>
  )
}
