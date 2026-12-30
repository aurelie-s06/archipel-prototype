import { useEffect, useRef } from 'react'
import { HEROS, INGREDIENTS, LIEUX, LIEU_ETAPE, type HerosId } from '../data'
import { cleDit, quitterSolo, useSolo } from '../solo'
import { ETAPE_FINALE, useJeu } from '../store'

export function Paroles({ etape, indicesSeuls = false }: { etape: number; indicesSeuls?: boolean }) {
  const paroles = useSolo((e) => e.paroles)
  const liste = useRef<HTMLUListElement>(null)
  const visibles = paroles.filter((p) => p.etape === etape && !(indicesSeuls && p.id.includes('merci-')))

  useEffect(() => {
    liste.current?.scrollTo({ top: liste.current.scrollHeight, behavior: 'smooth' })
  }, [visibles.length])

  if (visibles.length === 0) return <p className="paroles-vide">Tes alliés explorent leur île…</p>
  return (
    <ul className="paroles" ref={liste} aria-live="polite">
      {visibles.map((p) => {
        const heros = HEROS.find((h) => h.id === p.qui)!
        return (
          <li key={p.id} style={{ '--couleur': heros.couleur } as React.CSSProperties}>
            <strong>{heros.nom}</strong>
            {p.carte && <em> lit la carte {p.carte}</em>}
            <p>{p.texte}</p>
          </li>
        )
      })}
    </ul>
  )
}

function useObjectif(moi: HerosId) {
  const etape = useJeu((e) => e.etape)
  const tirage = useJeu((e) => e.tirage)
  const figurine = useJeu((e) => e.figurines[moi])
  const resolu = useJeu((e) => Boolean(e.resolues[`${moi}-${e.etape}`]))
  const resolues = useJeu((e) => e.resolues)
  const poses = useJeu((e) => INGREDIENTS.filter((i) => e.ingredients[i.id].place?.startsWith(`rituel-${moi}-`)).length)
  const dits = useSolo((e) => e.dits)

  if (tirage) return tirage.heros === moi ? 'À toi de jouer : lance le dé.' : 'Tes alliés lancent leur dé.'
  if (etape >= ETAPE_FINALE) return 'Formez le mot secret avec toutes les lettres.'
  const lieu = LIEU_ETAPE[etape]
  if (figurine !== `${moi}-${lieu}`) return `Avance ta figurine : ${LIEUX[moi][lieu]}.`
  const restants = HEROS.filter((h) => h.id !== moi && !dits[cleDit(etape, h.id)] && !resolues[`${h.id}-${etape}`])
  if (restants.length > 0) {
    const noms = restants.map((h) => h.nom).join(', ')
    return etape === 2 ? `Lis à voix haute les cartes posées devant toi. Elles attendent : ${noms}.` : `Ouvre ta longue-vue et dis ce que tu y vois à : ${noms}.`
  }
  if (resolu) return 'Bravo, tu as fini. Tes alliés terminent.'
  if (etape === 1) return poses < 3 ? `Écoute tes alliés et prends tes cartes au marché, dans l'ordre (${poses} sur 3).` : 'Ouvre ta longue-vue et redessine ton symbole.'
  if (etape === 2) return 'Écoute les trois poèmes, puis choisis ta carte dans ta longue-vue.'
  return 'Réussis ton petit jeu dans ta longue-vue, avec les indices de tes alliés.'
}

function Panneau({ moi }: { moi: HerosId }) {
  const etape = useJeu((e) => e.etape)
  const objectif = useObjectif(moi)
  return (
    <aside className="allies" aria-label="Démonstration">
      <div className="allies-tete">
        <span>Démonstration</span>
        <button onClick={quitterSolo}>Quitter</button>
      </div>
      <p className="allies-objectif">{objectif}</p>
      <Paroles etape={etape} />
    </aside>
  )
}

export default function Allies() {
  const moi = useSolo((e) => e.moi)
  const enCours = useJeu((e) => e.commencee && e.statut === 'en-cours')
  return moi && enCours ? <Panneau moi={moi} /> : null
}
