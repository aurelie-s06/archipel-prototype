import { useEffect, useState } from 'react'
import { HEROS, type IdCarteOmbre } from '../data'
import { CASES } from '../plateau'
import { carteOmbre, nomHeros, useJeu, type Tirage as EtatTirage } from '../store'
import { Schema } from './MiseEnPlace'

function nomLieu(id: string) {
  return CASES.find((c) => c.id === id)?.nom ?? id
}

function Consigne({ tirage, carte }: { tirage: EtatTirage; carte: IdCarteOmbre }) {
  const lanceur = nomHeros(tirage.heros)
  switch (carte) {
    case 'sablier':
      return <p>Le chronomètre gagne 2 minutes.</p>
    case 'temps':
      return <p>Le chronomètre perd 2 minutes.</p>
    case 'boussole':
      return <p>{lanceur} : regarde ta longue-vue, elle t'indique où chercher.</p>
    case 'savoir':
      return <p>{lanceur} verra sur sa longue-vue quelle carte vérité écarter.</p>
    case 'presage':
      return <p>{lanceur} recevra un indice sur sa longue-vue… mais il pourrait bien mentir.</p>
    case 'tempete':
      return <p>Chaque joueur recule sa figurine d'un lieu sur son île (3 vers 2, 2 vers 1, pont vers 3). Si le lieu est dans la brume, il ne bouge pas.</p>
    case 'illusion':
      return <p>Le prochain lieu où se rendra {lanceur} ne lui montrera aucun indice.</p>
    case 'envahissante':
      return tirage.cibles.length ? <p>Posez un jeton Brume sur : {tirage.cibles.map(nomLieu).join(' et ')}.</p> : <p>Aucun lieu libre : la brume se dissipe d'elle-même.</p>
    case 'effondre':
      return tirage.cibles[0] ? <p>Posez un jeton Brume sur {nomLieu(tirage.cibles[0])} : il reste bloqué jusqu'au prochain lancer.</p> : <p>Aucun pont ne cède cette fois.</p>
    default:
      return null
  }
}

function Choix({ carte, choix, setChoix }: { carte: IdCarteOmbre; choix: string[]; setChoix: (c: string[]) => void }) {
  const jetons = useJeu((e) => e.jetons)
  const ponts = useJeu((e) => e.effets.ponts)
  const basculer = (id: string, max: number) => setChoix(choix.includes(id) ? choix.filter((c) => c !== id) : [...choix, id].slice(-max))

  if (carte === 'cristal') {
    const brumes = Object.keys(jetons)
    return (
      <div className="tirage-choix">
        <p>Choisissez jusqu'à 2 lieux à libérer, puis retirez leurs jetons du plateau.</p>
        {brumes.map((id) => (
          <button key={id} aria-pressed={choix.includes(id)} onClick={() => basculer(id, 2)}>
            {nomLieu(id)}
          </button>
        ))}
      </div>
    )
  }
  if (carte === 'bouclier') {
    return (
      <div className="tirage-choix">
        <p>Quelle île protéger ?</p>
        {HEROS.map((h) => (
          <button key={h.id} aria-pressed={choix[0] === h.id} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => setChoix([h.id])}>
            {h.ile}
          </button>
        ))}
      </div>
    )
  }
  if (carte === 'pont') {
    return (
      <div className="tirage-choix">
        <p>Quel pont restaurer ? S'il est dans la brume, retirez son jeton.</p>
        {CASES.filter((c) => c.id.endsWith('-pont') && !ponts.includes(c.id)).map((c) => (
          <button key={c.id} aria-pressed={choix[0] === c.id} onClick={() => setChoix([c.id])}>
            {c.nom}
            {jetons[c.id] ? ' · brume' : ''}
          </button>
        ))}
      </div>
    )
  }
  return null
}

export default function Tirage() {
  const tirage = useJeu((e) => (e.statut === 'en-cours' ? e.tirage : null))
  const jetons = useJeu((e) => e.jetons)
  const lancerDe = useJeu((e) => e.lancerDe)
  const terminer = useJeu((e) => e.terminerTirage)
  const [choix, setChoix] = useState<string[]>([])

  useEffect(() => setChoix([]), [tirage?.carte, tirage?.etape, tirage?.source])

  if (!tirage) return null
  const lanceur = HEROS.find((h) => h.id === tirage.heros)!
  const carte = tirage.carte ? carteOmbre(tirage.carte) : null
  const attendChoix = (carte?.id === 'bouclier' || carte?.id === 'pont') && choix.length === 0
  const deplacements = [...tirage.derive, ...(tirage.releve ? [{ de: tirage.releve, vers: null }] : [])]

  return (
    <div className="ecran-table" role="dialog" aria-modal="true" aria-labelledby="tirage-titre">
      <div className="ecran-carte" style={{ '--couleur': lanceur.couleur } as React.CSSProperties}>
        <p className="ecran-sur">{tirage.source === 'erreur' ? 'Mauvaise carte vérité' : `Avant l'étape ${tirage.etape}`}</p>
        <h2 id="tirage-titre">{tirage.source === 'erreur' ? "L'Ombre frappe" : 'Tirage de dé'}</h2>

        {deplacements.length > 0 && (
          <div className="tirage-derive">
            <Schema jetons={jetons} marques={deplacements.map((d) => d.vers ?? '')} />
            <ul>
              {deplacements.map((d, i) => (
                <li key={i}>{d.vers ? `La brume dérive : déplacez le jeton de ${nomLieu(d.de)} vers ${nomLieu(d.vers)}.` : `Retirez le jeton de ${nomLieu(d.de)}.`}</li>
              ))}
            </ul>
          </div>
        )}

        {!carte && (
          <>
            <p className="tirage-qui">
              <span className="tirage-pastille" aria-hidden="true" />
              {lanceur.nom} lance le dé physique, puis entre le résultat.
            </p>
            <p className="ecran-petit">Pair : bonus. Impair : malus.</p>
            <div className="tirage-faces" role="group" aria-label="Résultat du dé">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button key={n} onClick={() => lancerDe(n)} aria-label={`Le dé affiche ${n}`}>
                  {n}
                </button>
              ))}
            </div>
          </>
        )}

        {carte && (
          <>
            <article className={`tirage-carte ${carte.type}`}>
              <p className="tirage-type">
                {tirage.valeur ? `${tirage.valeur} · ` : ''}
                {carte.type === 'bonus' ? 'Bonus' : 'Malus'}
              </p>
              <h3>{carte.nom}</h3>
              <p>{carte.texte.replace('le lanceur', lanceur.nom).replace('du lanceur', `de ${lanceur.nom}`).replace('au lanceur', `à ${lanceur.nom}`)}</p>
            </article>
            <Consigne tirage={tirage} carte={carte.id} />
            <Choix carte={carte.id} choix={choix} setChoix={setChoix} />
            <button className="principal" onClick={() => terminer(choix)} disabled={attendChoix}>
              Continuer
            </button>
          </>
        )}
      </div>
    </div>
  )
}
