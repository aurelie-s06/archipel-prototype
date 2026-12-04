import { useEffect, useState } from 'react'
import { useJeu } from '../store'
import { Message, Reussite, egal, sansAccents, useRetour, type ProprietesEnigme } from './commun'

const SYMBOLES_ANNEAUX = ['Flamme', 'Opale', 'Lune', 'Engrenage', 'Goutte', 'Étoile']
const NOMS_ANNEAUX = ['Anneau extérieur', 'Anneau du milieu', 'Anneau intérieur']

export function Anneaux({ resolu, resoudre }: ProprietesEnigme) {
  const [positions, setPositions] = useState([3, 4, 5])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Les anneaux s'emboîtent : la lanterne est prête." />

  const tourner = (i: number, delta: number) =>
    setPositions((p) => p.map((v, j) => (j === i ? (v + delta + SYMBOLES_ANNEAUX.length) % SYMBOLES_ANNEAUX.length : v)))
  const symboles = positions.map((p) => SYMBOLES_ANNEAUX[p])

  return (
    <div className="lv-enigme">
      <svg className="lv-anneaux" viewBox="0 0 200 200">
        {[90, 64, 38].map((r, i) => (
          <g key={r}>
            <circle cx={100} cy={100} r={r} fill={['#7a5a24', '#8f6c2e', '#a8823a'][i]} stroke="#3b2a12" strokeWidth={1.5} />
            <text x={100} y={100 - r + 17} className="lv-anneau-texte">
              {symboles[i]}
            </text>
          </g>
        ))}
        <circle cx={100} cy={100} r={12} fill="#fff1b8" stroke="#3b2a12" />
      </svg>
      {NOMS_ANNEAUX.map((nom, i) => (
        <div key={nom} className="lv-ligne">
          <span>{nom}</span>
          <div className="rangee">
            <button className="lv-rond" onClick={() => tourner(i, -1)} aria-label={`Tourner ${nom} à gauche`}>
              ↺
            </button>
            <button className="lv-rond" onClick={() => tourner(i, 1)} aria-label={`Tourner ${nom} à droite`}>
              ↻
            </button>
          </div>
        </div>
      ))}
      <button
        className="principal lv-plein"
        onClick={() => (egal(symboles, ['Flamme', 'Opale', 'Lune']) ? resoudre() : setRetour({ type: 'erreur', texte: 'Les anneaux refusent de se verrouiller.' }))}
      >
        Verrouiller
      </button>
      <Message retour={retour} />
    </div>
  )
}

const DUREE_INFUSION = 10

export function Inclinaison({ resolu, resoudre }: ProprietesEnigme) {
  const [angle, setAngle] = useState(0)
  const [tenu, setTenu] = useState(0)
  const dansZone = angle >= 30 && angle <= 45

  useEffect(() => {
    if (resolu) return
    if (!dansZone) {
      setTenu(0)
      return
    }
    const id = setInterval(() => setTenu((t) => t + 0.1), 100)
    return () => clearInterval(id)
  }, [dansZone, resolu])

  useEffect(() => {
    if (!resolu && tenu >= DUREE_INFUSION) resoudre()
  }, [tenu, resolu, resoudre])

  if (resolu) return <Reussite texte="L'infusion de lumière est prête pour la lanterne." />

  return (
    <div className="lv-enigme">
      <div className="lv-fiole-zone">
        <div className="lv-fiole" style={{ transform: `rotate(${angle}deg)` }} />
      </div>
      <label className="lv-curseur">
        <span>
          Inclinaison du téléphone <strong>{angle}°</strong>
        </span>
        <input type="range" min={0} max={90} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
      </label>
      <div className="lv-progression" aria-label="Infusion">
        <span style={{ width: `${Math.min(100, (tenu / DUREE_INFUSION) * 100)}%` }} />
      </div>
      <p className="lv-petit">{tenu > 0 ? `L'infusion prend… ${Math.floor(tenu)} s` : 'Rien ne se passe pour l’instant.'}</p>
    </div>
  )
}

const ORIENTATIONS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
const NOMS_ORIENTATIONS: Record<string, string> = { N: 'Nord', NE: 'Nord-Est', E: 'Est', SE: 'Sud-Est', S: 'Sud', SO: 'Sud-Ouest', O: 'Ouest', NO: 'Nord-Ouest' }

export function Miroirs({ resolu, resoudre }: ProprietesEnigme) {
  const [orientations, setOrientations] = useState([0, 0, 0])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="La lumière rebondit de miroir en miroir jusqu'à la lanterne." />

  const valeurs = orientations.map((o) => ORIENTATIONS[o])

  return (
    <div className="lv-enigme">
      <div className="lv-miroirs">
        {orientations.map((o, i) => (
          <button key={i} className="lv-miroir" onClick={() => setOrientations((v) => v.map((x, j) => (j === i ? (x + 1) % 8 : x)))}>
            <svg viewBox="0 0 60 60" style={{ transform: `rotate(${o * 45}deg)` }}>
              <circle cx={30} cy={30} r={27} fill="none" stroke="#8a6a35" strokeDasharray="2 3" />
              <path d="M30 6L37 20H23Z" fill="#2a2118" />
              <rect x={16} y={27} width={28} height={7} rx={1.5} fill="#c9d8e6" stroke="#2a2118" />
            </svg>
            <span>Miroir {i + 1}</span>
            <small>{NOMS_ORIENTATIONS[valeurs[i]]}</small>
          </button>
        ))}
      </div>
      <p className="lv-petit">Touche un miroir pour le faire pivoter d'un huitième de tour.</p>
      <button
        className="principal lv-plein"
        onClick={() => (egal(valeurs, ['NE', 'S', 'O']) ? resoudre() : setRetour({ type: 'erreur', texte: 'La lumière se perd dans la brume.' }))}
      >
        Projeter la lumière
      </button>
      <Message retour={retour} />
    </div>
  )
}

const SYMBOLES_FRAGMENTS = ['Engrenage', 'Goutte', 'Opale', 'Lune']
const POINTS_CARDINAUX = ['Nord', 'Est', 'Sud', 'Ouest']

export function Verrou({ resolu, resoudre }: ProprietesEnigme) {
  const victoire = useJeu((e) => e.victoire)
  const [mots, setMots] = useState(['', '', ''])
  const [sequence, setSequence] = useState(['', '', '', ''])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Le verrou cède : le Grand Phare s'allume !" />

  function valider() {
    const saisis = mots.map(sansAccents).sort()
    const motsJustes = egal(saisis, ['COURAGE', 'PARTAGE', 'REMEDE'])
    const sequenceJuste = egal(sequence, ['Engrenage', 'Goutte', 'Opale', 'Lune'])
    if (motsJustes && sequenceJuste) {
      resoudre()
      victoire()
      return
    }
    setRetour({
      type: 'erreur',
      texte: !motsJustes ? 'Les mots de lumière ne résonnent pas.' : 'La séquence des fragments est fausse.',
    })
  }

  return (
    <div className="lv-enigme">
      <p className="lv-sous-titre">Les 3 mots de lumière</p>
      {mots.map((m, i) => (
        <input
          key={i}
          className="lv-saisie"
          value={m}
          placeholder={`Mot ${i + 1}`}
          onChange={(e) => setMots(mots.map((v, j) => (j === i ? e.target.value : v)))}
          autoComplete="off"
          spellCheck={false}
        />
      ))}
      <p className="lv-sous-titre">Les fragments autour du phare</p>
      {POINTS_CARDINAUX.map((p, i) => (
        <label key={p} className="lv-champ lv-champ-ligne">
          <span>{p}</span>
          <select value={sequence[i]} onChange={(e) => setSequence(sequence.map((v, j) => (j === i ? e.target.value : v)))}>
            <option value="">—</option>
            {SYMBOLES_FRAGMENTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button className="principal lv-plein" onClick={valider} disabled={mots.some((m) => !m.trim()) || sequence.includes('')}>
        Ouvrir le verrou
      </button>
      <Message retour={retour} />
    </div>
  )
}
