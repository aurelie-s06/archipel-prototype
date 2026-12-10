import { useRef, useState } from 'react'
import { RITUELS, type HerosId } from '../data'
import { Message, Reussite, sansAccents, useRetour, type ProprietesEnigme } from './commun'

const REUSSITES: Record<HerosId, string> = {
  ignis: 'La chaudière des Forges ronfle à nouveau.',
  vespera: 'Le chaudron des Failles bouillonne de lumière.',
  aria: "La balance s'équilibre : la Citadelle s'éveille.",
  sombrelune: "Le télescope s'allume au-dessus de l'Observatoire.",
}

const CHIFFRES = ['I', 'II', 'III']

export function Rituel({ heros, resolu, resoudre }: ProprietesEnigme & { heros: HerosId }) {
  const [lettres, setLettres] = useState(['', '', ''])
  const [retour, setRetour] = useRetour()
  const cases = useRef<(HTMLInputElement | null)[]>([])
  if (resolu) return <Reussite texte={REUSSITES[heros]} />

  const ecrire = (i: number, valeur: string) => {
    const lettre = sansAccents(valeur).replace(/[^A-Z]/g, '').slice(-1)
    setLettres((l) => l.map((v, j) => (j === i ? lettre : v)))
    if (lettre && i < 2) cases.current[i + 1]?.focus()
  }

  const valider = () => {
    if (lettres.join('') === RITUELS[heros].mot) resoudre()
    else setRetour({ type: 'erreur', texte: "Le rituel ne prend pas. Vérifie les cartes et leur ordre." })
  }

  return (
    <div className="lv-enigme">
      <div className="lv-rituel">
        {lettres.map((l, i) => (
          <label key={i} className="lv-rituel-case">
            <span>{CHIFFRES[i]}</span>
            <input
              ref={(el) => {
                cases.current[i] = el
              }}
              value={l}
              onChange={(e) => ecrire(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !l && i > 0) cases.current[i - 1]?.focus()
                if (e.key === 'Enter' && lettres.every(Boolean)) valider()
              }}
              aria-label={`Lettre de la carte ${CHIFFRES[i]}`}
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
            />
          </label>
        ))}
      </div>
      <button className="principal lv-plein" onClick={valider} disabled={!lettres.every(Boolean)}>
        Lancer le rituel
      </button>
      <Message retour={retour} />
    </div>
  )
}
