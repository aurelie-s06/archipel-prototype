import { useState } from 'react'
import { Message, Reussite, egal, useRetour, type ProprietesEnigme } from './commun'

const VANNES = [
  { nom: 'Rouge', couleur: '#d6453d' },
  { nom: 'Bleue', couleur: '#3d7fd6' },
  { nom: 'Verte', couleur: '#3fa66a' },
]

export function Vannes({ resolu, resoudre }: ProprietesEnigme) {
  const [valeurs, setValeurs] = useState([1, 1, 1])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="La chaudière des Forges ronfle à nouveau." />

  const changer = (i: number, delta: number) =>
    setValeurs((v) => v.map((n, j) => (j === i ? Math.min(6, Math.max(1, n + delta)) : n)))

  return (
    <div className="lv-enigme">
      <div className="lv-vannes">
        {VANNES.map((v, i) => (
          <div key={v.nom} className="lv-vanne" style={{ '--couleur': v.couleur } as React.CSSProperties}>
            <span className="lv-vanne-nom">{v.nom}</span>
            <button className="lv-rond" onClick={() => changer(i, 1)} aria-label={`Augmenter la vanne ${v.nom}`}>
              +
            </button>
            <span className="lv-vanne-valeur">{valeurs[i]}</span>
            <button className="lv-rond" onClick={() => changer(i, -1)} aria-label={`Diminuer la vanne ${v.nom}`}>
              −
            </button>
          </div>
        ))}
      </div>
      <button className="principal lv-plein" onClick={() => (egal(valeurs, [3, 5, 4]) ? resoudre() : setRetour({ type: 'erreur', texte: 'La pression retombe… ce ne sont pas les bons réglages.' }))}>
        Ouvrir les vannes
      </button>
      <Message retour={retour} />
    </div>
  )
}

const INGREDIENTS = ['Minerai', 'Fleur', "Poussière d'étoile", 'Plume de corbeau', 'Sel noir', 'Écaille']

export function Chaudron({ resolu, resoudre }: ProprietesEnigme) {
  const [inclinaison, setInclinaison] = useState(25)
  const [verses, setVerses] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Le chaudron des Failles bouillonne de lumière." />

  function verser(nom: string) {
    if (inclinaison > 5) {
      setRetour({ type: 'erreur', texte: 'Le chaudron déborde ! Pose d’abord ton téléphone à plat.' })
      return
    }
    const suite = [...verses, nom]
    if (suite.length < 3) return setVerses(suite)
    if (egal(suite, ['Minerai', 'Fleur', "Poussière d'étoile"])) resoudre()
    else {
      setVerses([])
      setRetour({ type: 'erreur', texte: 'Le mélange tourne au noir. Le chaudron se vide.' })
    }
  }

  return (
    <div className="lv-enigme">
      <label className="lv-curseur">
        <span>
          Inclinaison du téléphone <strong>{inclinaison}°</strong> {inclinaison <= 5 ? '· à plat' : ''}
        </span>
        <input type="range" min={0} max={40} value={inclinaison} onChange={(e) => setInclinaison(Number(e.target.value))} />
      </label>
      <p className="lv-petit">Dans le chaudron : {verses.length ? verses.join(' → ') : 'rien pour l’instant'}</p>
      <div className="lv-grille-2">
        {INGREDIENTS.map((nom) => (
          <button key={nom} onClick={() => verser(nom)} disabled={verses.includes(nom)}>
            {nom}
          </button>
        ))}
      </div>
      <Message retour={retour} />
    </div>
  )
}

const SYMBOLES = ['Enclume', 'Fiole', 'Croissant de lune', 'Couronne', 'Épée', 'Plume']

export function Balance({ resolu, resoudre }: ProprietesEnigme) {
  const [code, setCode] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="La balance s'équilibre : la Citadelle s'éveille." />

  function valider() {
    if (egal(code, ['Enclume', 'Fiole', 'Croissant de lune'])) resoudre()
    else {
      setCode([])
      setRetour({ type: 'erreur', texte: 'La balance penche et rejette le code.' })
    }
  }

  return (
    <div className="lv-enigme">
      <div className="lv-emplacements">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`lv-emplacement${code[i] ? ' plein' : ''}`}>
            <small>{['I', 'II', 'III'][i]}</small>
            {code[i] ?? '—'}
          </span>
        ))}
      </div>
      <div className="lv-grille-2">
        {SYMBOLES.map((s) => (
          <button key={s} onClick={() => code.length < 3 && setCode([...code, s])} disabled={code.includes(s) || code.length >= 3}>
            {s}
          </button>
        ))}
      </div>
      <div className="rangee">
        <button className="discret" onClick={() => setCode([])}>
          Effacer
        </button>
        <button className="principal lv-plein" onClick={valider} disabled={code.length < 3}>
          Poser sur la balance
        </button>
      </div>
      <Message retour={retour} />
    </div>
  )
}

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
const NOMS_DIRECTIONS: Record<string, string> = { N: 'Nord', NE: 'Nord-Est', E: 'Est', SE: 'Sud-Est', S: 'Sud', SO: 'Sud-Ouest', O: 'Ouest', NO: 'Nord-Ouest' }
const ASTRES: Record<string, string> = { N: 'cercle', NE: 'losange', E: 'croix', SE: 'étoile', S: 'arc', SO: 'carré', O: 'spirale', NO: 'triangle' }

function FormeAstre({ forme, x, y }: { forme: string; x: number; y: number }) {
  const t = 9
  const props = { stroke: '#fff6c8', strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round' as const }
  switch (forme) {
    case 'cercle':
      return <circle cx={x} cy={y} r={t} {...props} />
    case 'losange':
      return <polygon points={`${x},${y - t} ${x + t},${y} ${x},${y + t} ${x - t},${y}`} {...props} />
    case 'croix':
      return <path d={`M${x - t} ${y - t}L${x + t} ${y + t}M${x + t} ${y - t}L${x - t} ${y + t}`} {...props} />
    case 'étoile':
      return <path d={`M${x} ${y - t}L${x} ${y + t}M${x - t} ${y}L${x + t} ${y}M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}`} {...props} />
    case 'arc':
      return <path d={`M${x - t} ${y + 4}Q${x} ${y - 12} ${x + t} ${y + 4}`} {...props} />
    case 'carré':
      return <rect x={x - 7} y={y - 7} width={14} height={14} {...props} />
    case 'spirale':
      return <path d={`M${x} ${y}m0 0a2 2 0 1 1 3 2a5 5 0 1 1 -8 -4a8 8 0 1 1 12 7`} {...props} />
    default:
      return <polygon points={`${x},${y - t} ${x + t},${y + t * 0.8} ${x - t},${y + t * 0.8}`} {...props} />
  }
}

export function Faisceau({ resolu, resoudre }: ProprietesEnigme) {
  const [angle, setAngle] = useState(0)
  const [captes, setCaptes] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Les trois astres brillent au-dessus de l'Observatoire." />

  const secteur = DIRECTIONS[Math.round(angle / 45) % 8]
  const rad = ((angle - 90) * Math.PI) / 180

  function capter() {
    if (captes.includes(secteur)) return
    const suite = [...captes, secteur]
    if (suite.length < 3) {
      setCaptes(suite)
      setRetour({ type: 'info', texte: `Astre capté : ${ASTRES[secteur]} au ${NOMS_DIRECTIONS[secteur]}.` })
      return
    }
    if (['NO', 'E', 'S'].every((d) => suite.includes(d))) resoudre()
    else {
      setCaptes([])
      setRetour({ type: 'erreur', texte: 'Les astres captés se dispersent : ce ne sont pas les bons.' })
    }
  }

  return (
    <div className="lv-enigme">
      <svg className="lv-ciel" viewBox="0 0 200 200">
        <circle cx={100} cy={100} r={96} fill="#05070f" stroke="#2b3858" />
        <path
          d={`M100 100L${100 + Math.cos(rad - 0.38) * 96} ${100 + Math.sin(rad - 0.38) * 96}A96 96 0 0 1 ${100 + Math.cos(rad + 0.38) * 96} ${100 + Math.sin(rad + 0.38) * 96}Z`}
          fill="rgba(255, 230, 150, 0.22)"
        />
        {DIRECTIONS.map((d, i) => {
          const a = ((i * 45 - 90) * Math.PI) / 180
          const visible = d === secteur || captes.includes(d)
          return (
            <g key={d} opacity={visible ? 1 : 0}>
              <FormeAstre forme={ASTRES[d]} x={100 + Math.cos(a) * 66} y={100 + Math.sin(a) * 66} />
            </g>
          )
        })}
        {DIRECTIONS.map((d, i) => {
          const a = ((i * 45 - 90) * Math.PI) / 180
          return (
            <text key={d} x={100 + Math.cos(a) * 88} y={100 + Math.sin(a) * 88 + 3} className="lv-ciel-dir">
              {d}
            </text>
          )
        })}
      </svg>
      <label className="lv-curseur">
        <span>
          Orientation du téléphone <strong>{NOMS_DIRECTIONS[secteur]}</strong>
        </span>
        <input type="range" min={0} max={359} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
      </label>
      <p className="lv-petit">Astres captés : {captes.length} / 3</p>
      <button className="principal lv-plein" onClick={capter} disabled={captes.includes(secteur)}>
        Capter cet astre
      </button>
      <Message retour={retour} />
    </div>
  )
}
