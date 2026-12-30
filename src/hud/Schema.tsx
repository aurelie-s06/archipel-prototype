import { CASES, ILES } from '../plateau'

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
