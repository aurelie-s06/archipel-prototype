import { useState } from 'react'
import { Message, Reussite, egal, useRetour, type ProprietesEnigme } from './commun'

const ENGRENAGES = ['Carré en cuivre', 'Étoile en acier', 'Rond en laiton', 'Carré en acier', 'Étoile en laiton', 'Rond en cuivre']
const AXES = ['Axe du haut', 'Axe du milieu', 'Axe du bas']

export function Engrenages({ resolu, resoudre }: ProprietesEnigme) {
  const [choix, setChoix] = useState(['', '', ''])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Le pont des Forges se déploie dans un grincement." />

  return (
    <div className="lv-enigme">
      {AXES.map((axe, i) => (
        <label key={axe} className="lv-champ">
          <span>{axe}</span>
          <select value={choix[i]} onChange={(e) => setChoix(choix.map((c, j) => (j === i ? e.target.value : c)))}>
            <option value="">Choisir un engrenage…</option>
            {ENGRENAGES.map((g) => (
              <option key={g} value={g} disabled={choix.includes(g) && choix[i] !== g}>
                {g}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button
        className="principal lv-plein"
        disabled={choix.includes('')}
        onClick={() =>
          egal(choix, ['Carré en cuivre', 'Étoile en acier', 'Rond en laiton'])
            ? resoudre()
            : setRetour({ type: 'erreur', texte: 'Le levier se bloque : les engrenages ne s’emboîtent pas.' })
        }
      >
        Actionner le levier
      </button>
      <Message retour={retour} />
    </div>
  )
}

const CRISTAUX = [
  { nom: 'rouge', couleur: '#d6453d' },
  { nom: 'jaune', couleur: '#e8b923' },
  { nom: 'vert', couleur: '#3fa66a' },
  { nom: 'bleu', couleur: '#3d7fd6' },
]
const ORDRE_CRISTAUX = ['vert', 'bleu', 'rouge', 'jaune']

export function Cristaux({ resolu, resoudre }: ProprietesEnigme) {
  const [touches, setTouches] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Les cristaux chantent : le pont des Failles s'illumine." />

  function toucher(nom: string) {
    const suite = [...touches, nom]
    if (ORDRE_CRISTAUX[suite.length - 1] !== nom) {
      setTouches([])
      setRetour({ type: 'erreur', texte: 'Les cristaux s’éteignent. Recommence depuis le début.' })
      return
    }
    if (suite.length === 4) resoudre()
    else setTouches(suite)
  }

  return (
    <div className="lv-enigme">
      <div className="lv-cristaux">
        {CRISTAUX.map((c) => (
          <button
            key={c.nom}
            className={`lv-cristal${touches.includes(c.nom) ? ' allume' : ''}`}
            style={{ '--couleur': c.couleur } as React.CSSProperties}
            onClick={() => toucher(c.nom)}
            disabled={touches.includes(c.nom)}
            aria-label={`Cristal ${c.nom}`}
          />
        ))}
      </div>
      <p className="lv-petit">Cristaux allumés : {touches.length} / 4</p>
      <Message retour={retour} />
    </div>
  )
}

const LIGNES = 4
const COLONNES = ['G', 'C', 'D']
const SURES = new Set(['1D', '2D', '2C', '3C', '3G', '4G'])

export function Dalles({ resolu, resoudre }: ProprietesEnigme) {
  const [position, setPosition] = useState<{ l: number; c: number } | null>(null)
  const [brisees, setBrisees] = useState<string[]>([])
  const [chemin, setChemin] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="Tu as traversé : le pont de la Citadelle tient bon." />

  function marcher(l: number, c: number) {
    const voisin = position ? Math.abs(position.l - l) + Math.abs(position.c - c) === 1 : l === 1
    if (!voisin) {
      setRetour({ type: 'info', texte: position ? 'Avance d’une dalle à la fois.' : 'Commence par la rangée du bas.' })
      return
    }
    const cle = `${l}${COLONNES[c]}`
    if (!SURES.has(cle)) {
      setBrisees((b) => [...b, cle])
      setPosition(null)
      setChemin([])
      setRetour({ type: 'erreur', texte: 'La dalle se brise ! Tu retournes au départ.' })
      return
    }
    setPosition({ l, c })
    setChemin((ch) => [...ch, cle])
    if (l === LIGNES) resoudre()
  }

  return (
    <div className="lv-enigme">
      <p className="lv-petit lv-centre">Arrivée</p>
      <div className="lv-dalles">
        {Array.from({ length: LIGNES }, (_, i) => LIGNES - i).map((l) =>
          COLONNES.map((col, c) => {
            const cle = `${l}${col}`
            const ici = position?.l === l && position?.c === c
            return (
              <button
                key={cle}
                className={`lv-dalle${brisees.includes(cle) ? ' brisee' : ''}${chemin.includes(cle) ? ' parcourue' : ''}${ici ? ' ici' : ''}`}
                onClick={() => marcher(l, c)}
                disabled={brisees.includes(cle)}
                aria-label={`Dalle rangée ${l}, colonne ${col}`}
              >
                {ici ? '●' : ''}
              </button>
            )
          })
        )}
      </div>
      <p className="lv-petit lv-centre">Départ</p>
      <Message retour={retour} />
    </div>
  )
}

const ETOILES = [
  { nom: 'Allumage du Phare', x: 150, y: 40 },
  { nom: 'Ère des Failles', x: 60, y: 60 },
  { nom: 'Premier feu', x: 40, y: 150 },
  { nom: "Ère de l'Observatoire", x: 158, y: 128 },
  { nom: 'Ère des Forges', x: 100, y: 170 },
  { nom: 'Ère de la Citadelle', x: 92, y: 98 },
]
const ORDRE_ETOILES = ['Premier feu', 'Ère des Forges', 'Ère des Failles', 'Ère de la Citadelle', "Ère de l'Observatoire", 'Allumage du Phare']

export function Constellation({ resolu, resoudre }: ProprietesEnigme) {
  const [reliees, setReliees] = useState<string[]>([])
  const [retour, setRetour] = useRetour()
  if (resolu) return <Reussite texte="La constellation des âges brille sur l'Observatoire." />

  function relier(nom: string) {
    if (reliees.includes(nom)) return
    const suite = [...reliees, nom]
    if (ORDRE_ETOILES[suite.length - 1] !== nom) {
      setReliees([])
      setRetour({ type: 'erreur', texte: 'Le fil de lumière se rompt. Recommence.' })
      return
    }
    if (suite.length === ORDRE_ETOILES.length) resoudre()
    else setReliees(suite)
  }

  const points = reliees.map((n) => ETOILES.find((e) => e.nom === n)!)

  return (
    <div className="lv-enigme">
      <svg className="lv-ciel lv-ciel-carre" viewBox="0 0 200 200">
        <rect width={200} height={200} fill="#0a0f1e" />
        <polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#ffe27a" strokeWidth={2} />
        {ETOILES.map((e) => (
          <g key={e.nom} className="lv-etoile" onClick={() => relier(e.nom)}>
            <circle cx={e.x} cy={e.y} r={14} fill="transparent" />
            <circle cx={e.x} cy={e.y} r={reliees.includes(e.nom) ? 6 : 4.5} fill={reliees.includes(e.nom) ? '#ffe27a' : '#e9edf5'} />
            <text x={e.x} y={e.y + 16} className="lv-etoile-nom">
              {e.nom}
            </text>
          </g>
        ))}
      </svg>
      <p className="lv-petit">Étoiles reliées : {reliees.length} / 6</p>
      <Message retour={retour} />
    </div>
  )
}
