import { HEROS } from '../data'
import { CASES, ILES } from '../plateau'
import { nomEmplacement, useJeu } from '../store'

const ECHELLE = 13

export function Schema({ jetons, marques = [] }: { jetons: Record<string, number>; marques?: string[] }) {
  return (
    <svg className="schema" viewBox="-100 -100 200 200" role="img" aria-label="Schéma du plateau avec les jetons Brume">
      <circle r={88} className="schema-mer" />
      <circle r={17} className="schema-quai" />
      {ILES.map((ile) => (
        <g key={ile.id}>
          <line x1={0} y1={0} x2={ile.x * ECHELLE} y2={ile.z * ECHELLE} className="schema-pont" />
          <circle cx={ile.x * ECHELLE} cy={ile.z * ECHELLE} r={21} fill={ile.couleur} className="schema-ile" />
        </g>
      ))}
      {CASES.map((c) => {
        const brume = jetons[c.id]
        return (
          <g key={c.id} transform={`translate(${c.x * ECHELLE} ${c.z * ECHELLE})`}>
            {brume ? <circle r={9} className={`schema-brume${marques.includes(c.id) ? ' marque' : ''}`} /> : null}
            <circle r={5.4} className="schema-lieu" />
            <text y={2.2} className="schema-num">
              {c.court === 'Pont' ? 'P' : c.court}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function MiseEnPlace() {
  const miseEnPlace = useJeu((e) => e.miseEnPlace && e.statut === 'en-cours')
  const jetons = useJeu((e) => e.jetons)
  const valider = useJeu((e) => e.validerMiseEnPlace)
  if (!miseEnPlace) return null
  const places = Object.keys(jetons)

  return (
    <div className="ecran-table" role="dialog" aria-modal="true" aria-labelledby="mep-titre">
      <div className="ecran-carte ecran-large">
        <p className="ecran-sur">Mise en place</p>
        <h2 id="mep-titre">Recopiez la brume sur le plateau</h2>
        <div className="mep-corps">
          <Schema jetons={jetons} marques={places} />
          <div>
            <p>Posez un jeton Brume sur chacun de ces lieux. Chaque île a sa zone brumée, tirée au hasard.</p>
            <ul className="mep-liste">
              {places.map((id) => {
                const ile = CASES.find((c) => c.id === id)!.ile
                const h = HEROS.find((x) => x.id === ile)!
                return (
                  <li key={id} style={{ '--couleur': h.couleur } as React.CSSProperties}>
                    <span aria-hidden="true" />
                    {nomEmplacement(h.id, id)} <em>{h.ile}</em>
                  </li>
                )
              })}
            </ul>
            <p className="ecran-petit">Les figurines partent du lieu 1 de leur île. Les cartes ingrédient attendent au marché, les cartes vérité face cachée devant chaque joueur.</p>
            <button className="principal" onClick={valider} autoFocus>
              La brume est posée, on commence
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
