import { useRef, useState } from 'react'
import { INGREDIENTS, RITUELS, type HerosId } from '../data'
import { useJeu } from '../store'
import { egal, type ProprietesEnigme } from './commun'

const POINTS = Array.from({ length: 9 }, (_, i) => ({ i, x: 30 + (i % 3) * 70, y: 30 + Math.floor(i / 3) * 70 }))
const RAYON_PRISE = 26

export function traceJuste(heros: HerosId, chemin: number[]) {
  const attendu = RITUELS[heros].trace
  return egal(chemin, attendu) || egal(chemin, [...attendu].reverse())
}

function CartesPosees({ heros }: { heros: HerosId }) {
  const ingredients = useJeu((e) => e.ingredients)
  return (
    <ol className="lv-posees" aria-label="Tes cartes ingrédient">
      {['I', 'II', 'III'].map((chiffre, i) => {
        const carte = INGREDIENTS.find((ing) => ingredients[ing.id].place === `rituel-${heros}-${i + 1}`)
        return (
          <li key={chiffre} className={carte ? '' : 'vide'}>
            <span>{chiffre}</span>
            {carte && (
              <svg viewBox="0 0 220 220" role="img" aria-label={`Trait de la carte ${carte.nom}`}>
                {POINTS.map((p) => (
                  <circle key={p.i} cx={p.x} cy={p.y} r={7} />
                ))}
                <line x1={POINTS[carte.trait[0]].x} y1={POINTS[carte.trait[0]].y} x2={POINTS[carte.trait[1]].x} y2={POINTS[carte.trait[1]].y} />
              </svg>
            )}
            <small>{carte ? carte.nom : 'À prendre au marché'}</small>
          </li>
        )
      })}
    </ol>
  )
}

export function Trace({ heros, resolu, resoudre }: ProprietesEnigme & { heros: HerosId }) {
  const [chemin, setChemin] = useState<number[]>([])
  const [trace, setTrace] = useState(false)
  const [confirmer, setConfirmer] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  if (resolu) return null

  const pointSous = (ev: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const x = ((ev.clientX - r.left) / r.width) * 220
    const y = ((ev.clientY - r.top) / r.height) * 220
    return POINTS.find((p) => Math.hypot(p.x - x, p.y - y) < RAYON_PRISE)?.i ?? null
  }
  const ajouter = (i: number | null) => {
    if (i === null) return
    setChemin((c) => (c.includes(i) ? c : [...c, i]))
    setConfirmer(false)
  }

  const ligne = chemin.map((i) => `${POINTS[i].x},${POINTS[i].y}`).join(' ')

  return (
    <div className="lv-enigme">
      <CartesPosees heros={heros} />
      <svg
        ref={svg}
        className="lv-trace"
        viewBox="0 0 220 220"
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId)
          setTrace(true)
          ajouter(pointSous(ev))
        }}
        onPointerMove={(ev) => trace && ajouter(pointSous(ev))}
        onPointerUp={() => setTrace(false)}
        onPointerCancel={() => setTrace(false)}
        role="img"
        aria-label={`Grille de 9 points, ${chemin.length} reliés`}
      >
        {chemin.length > 1 && <polyline points={ligne} className="lv-trace-ligne" />}
        {POINTS.map((p) => (
          <circle key={p.i} cx={p.x} cy={p.y} r={chemin.includes(p.i) ? 11 : 8} className={`lv-trace-point${chemin.includes(p.i) ? ' pris' : ''}${chemin[0] === p.i ? ' debut' : ''}`} />
        ))}
      </svg>
      <div className="lv-trace-boutons">
        {POINTS.map((p) => (
          <button key={p.i} className="lv-trace-acces" onClick={() => ajouter(p.i)} aria-label={`Point ${p.i + 1}`} />
        ))}
        <button onClick={() => (setChemin([]), setConfirmer(false))} disabled={chemin.length === 0}>
          Effacer
        </button>
        {confirmer ? (
          <button className="principal" onClick={() => resoudre(traceJuste(heros, chemin))}>
            Sûr ? Valider pour de bon
          </button>
        ) : (
          <button className="principal" onClick={() => setConfirmer(true)} disabled={chemin.length < 2}>
            Valider mon symbole
          </button>
        )}
      </div>
      <p className="lv-petit">Relie les points en glissant de l'un à l'autre, ou clique dessus un par un.</p>
    </div>
  )
}
