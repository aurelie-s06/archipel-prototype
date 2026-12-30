import { useEffect, useRef, useState } from 'react'
import { HEROS, type IdCarteOmbre } from '../data'
import { CASES } from '../plateau'
import { useMoi } from '../reseau'
import { carteOmbre, nomHeros, ordreDes, useJeu, type Tirage as EtatTirage } from '../store'
import { Schema } from './Schema'

function nomLieu(id: string) {
  return CASES.find((c) => c.id === id)?.nom ?? id
}

const POINTS: Record<number, [number, number][]> = {
  1: [[30, 30]],
  2: [[18, 18], [42, 42]],
  3: [[17, 17], [30, 30], [43, 43]],
  4: [[18, 18], [42, 18], [18, 42], [42, 42]],
  5: [[18, 18], [42, 18], [30, 30], [18, 42], [42, 42]],
  6: [[18, 16], [42, 16], [18, 30], [42, 30], [18, 44], [42, 44]],
}

function Face({ valeur }: { valeur: number }) {
  return (
    <svg className="de-face" viewBox="0 0 60 60" aria-hidden="true">
      <rect x="3" y="3" width="54" height="54" rx="11" />
      {POINTS[valeur].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" />
      ))}
    </svg>
  )
}

const CERCLE = (r: number, x = 0, y = 0) => `M${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y}`

const ICONES: Record<IdCarteOmbre, string> = {
  sablier: 'M-10 -16 H10 M-10 16 H10 M-8 -16 Q-8 -4 0 0 Q8 -4 8 -16 M-8 16 Q-8 4 0 0 Q8 4 8 16 M-4 12 H4',
  temps: 'M-10 -16 H10 M-10 16 H10 M-8 -16 Q-8 -4 0 0 Q8 -4 8 -16 M-8 16 Q-8 4 0 0 Q8 4 8 16 M-14 -6 L-4 -2 L-9 4 L2 9',
  cristal: 'M0 -17 L11 -4 L0 17 L-11 -4 Z M-11 -4 H11 M-5 -4 L0 17 M5 -4 L0 17 M-5 -4 L0 -17 M5 -4 L0 -17',
  boussole: `${CERCLE(15)} M0 -11 L4 0 L0 11 L-4 0 Z M0 -15 V-18`,
  bouclier: 'M0 -17 Q9 -13 15 -14 Q16 4 9 11 Q4 15 0 17 Q-4 15 -9 11 Q-16 4 -15 -14 Q-9 -13 0 -17 Z M0 -10 V10 M-8 -2 H8',
  savoir: 'M0 -9 Q-7 -14 -16 -11 V12 Q-7 9 0 13 Q7 9 16 12 V-11 Q7 -14 0 -9 Z M0 -9 V13 M-12 -5 H-4 M-12 0 H-4 M4 -5 H12 M4 0 H12',
  pont: 'M-18 7 H18 M-15 7 Q0 -15 15 7 M-9 7 V-2 M0 7 V-5 M9 7 V-2 M-18 11 H18',
  envahissante: 'M-13 4 Q-17 4 -16 -1 Q-15 -6 -9 -5 Q-7 -12 1 -11 Q8 -10 9 -4 Q15 -5 15 1 Q15 5 11 5 Z M-16 10 Q-12 8 -8 10 Q-4 12 0 10 Q4 8 8 10 Q12 12 16 10 M-12 15 Q-8 13 -4 15 Q0 17 4 15 Q8 13 12 15',
  effondre: 'M-18 7 H-4 M4 7 H18 M-15 7 Q-9 -6 -3 -4 M3 -4 Q9 -6 15 7 M-9 7 V-1 M9 7 V-1 M-1 2 L-3 9 L0 14 M2 4 L1 12',
  presage: `M-17 0 Q0 -13 17 0 Q0 13 -17 0 Z ${CERCLE(5)} M0 -17 V-13 M-11 -14 L-9 -10 M11 -14 L9 -10`,
  tempete: 'M2 0 A2 2 0 1 1 -2 -1 A5 5 0 1 1 7 2 A9 9 0 1 1 -9 -5 A13 13 0 1 1 13 7',
  illusion: `M-16 -7 Q0 -12 16 -7 Q15 9 5 9 Q0 4 -5 9 Q-15 9 -16 -7 Z ${CERCLE(3, -7, -1)} ${CERCLE(3, 7, -1)}`,
}

function Consigne({ tirage, carte }: { tirage: EtatTirage; carte: IdCarteOmbre }) {
  const lanceur = nomHeros(tirage.heros)
  const protege = useJeu((e) => e.effets.boucliers.includes(tirage.heros))
  switch (carte) {
    case 'sablier':
      return <p>Le chronomètre de toute l'équipe gagne 2 minutes.</p>
    case 'temps':
      return <p>Le chronomètre de toute l'équipe perd 2 minutes.</p>
    case 'cristal':
      return tirage.cibles.length ? <p>La brume quitte {tirage.cibles.map(nomLieu).join(' et ')}.</p> : null
    case 'pont':
      return <p>Le pont de {lanceur} restera dégagé jusqu'à la fin.</p>
    case 'envahissante':
      if (protege) return <p>Le bouclier de {lanceur} arrête la brume : son île reste dégagée.</p>
      if (tirage.cibles.length === 0) return <p>Aucun lieu libre : la brume se dissipe d'elle-même.</p>
      if (tirage.cibles.length === 1) return <p>Il ne restait qu'un lieu libre sur l'île : la brume recouvre {nomLieu(tirage.cibles[0])}.</p>
      return <p>La brume recouvre {tirage.cibles.map(nomLieu).join(' et ')}.</p>
    case 'effondre':
      if (protege) return <p>Le bouclier de {lanceur} tient le pont debout.</p>
      return tirage.cibles[0] ? <p>La brume recouvre {nomLieu(tirage.cibles[0])}.</p> : null
    case 'tempete':
      return <p>La figurine de {lanceur} recule d'un lieu.</p>
    default:
      return <p>L'effet s'affiche dans la longue-vue de {lanceur}.</p>
  }
}

export default function Tirage() {
  const tirage = useJeu((e) => (e.statut === 'en-cours' && !e.longueVue && !e.carteLue ? e.tirage : null))
  const jetons = useJeu((e) => e.jetons)
  const lancerDe = useJeu((e) => e.lancerDe)
  const terminer = useJeu((e) => e.terminerTirage)
  const moi = useMoi()
  const [roule, setRoule] = useState(false)
  const [face, setFace] = useState(6)
  const minuteurs = useRef<number[]>([])

  const arreter = () => {
    for (const id of minuteurs.current.splice(0)) window.clearInterval(id)
    setRoule(false)
  }

  const rouler = (valeur: number, ensuite?: () => void) => {
    arreter()
    setRoule(true)
    minuteurs.current.push(
      window.setInterval(() => setFace((f) => ((f + Math.floor(Math.random() * 5)) % 6) + 1), 90),
      window.setTimeout(() => {
        arreter()
        setFace(valeur)
        ensuite?.()
      }, 1100),
    )
  }

  useEffect(() => arreter, [tirage?.heros, tirage?.etape, tirage?.source])

  if (!tirage) return null
  const lanceur = HEROS.find((h) => h.id === tirage.heros)!
  const carte = tirage.carte ? carteOmbre(tirage.carte) : null
  const deplacements = [...tirage.derive, ...tirage.releve.map((de) => ({ de, vers: null }))]
  const ordre = ordreDes(tirage.etape)
  const rang = ordre.length - tirage.file.length - 1
  const erreur = tirage.source === 'erreur'
  const aMoi = moi === null || moi === tirage.heros
  const lancer = () => {
    const valeur = Math.floor(Math.random() * 6) + 1
    rouler(valeur, () => lancerDe(valeur))
  }

  return (
    <div className="ecran-table" role="dialog" aria-modal="true" aria-labelledby="tirage-titre">
      <div className="de-fenetre" style={{ '--couleur': lanceur.couleur } as React.CSSProperties}>
        <header className="de-tete">
          <p className="de-sur">{erreur ? 'Mauvaise carte vérité' : `Avant l'étape ${tirage.etape} · le dé de l'Ombre`}</p>
          <h2 id="tirage-titre">{erreur ? `L'Ombre frappe ${lanceur.nom}` : moi === tirage.heros ? 'À toi de lancer le dé' : `${lanceur.nom} lance le dé`}</h2>
          {!erreur && (
            <ol className="de-ordre" aria-label="Ordre des lancers">
              {ordre.map((id, i) => {
                const h = HEROS.find((x) => x.id === id)!
                return (
                  <li key={id} className={i < rang ? 'fait' : i === rang ? 'actuel' : ''} style={{ '--couleur': h.couleur } as React.CSSProperties} aria-current={i === rang ? 'step' : undefined}>
                    {h.nom}
                  </li>
                )
              })}
            </ol>
          )}
        </header>

        {!carte && deplacements.length > 0 && (
          <div className="tirage-derive">
            <Schema jetons={jetons} marques={deplacements.map((d) => d.vers ?? '')} />
            <ul>
              {deplacements.map((d, i) => (
                <li key={i}>{d.vers ? `La brume dérive de ${nomLieu(d.de)} vers ${nomLieu(d.vers)}.` : `La brume quitte ${nomLieu(d.de)}.`}</li>
              ))}
            </ul>
          </div>
        )}

        {!carte && (
          <div className="de-choix">
            <div className={`de-lancer${roule ? ' roule' : ''}`}>
              <Face valeur={face} />
            </div>
            {aMoi ? (
              <button className="de-suivant" onClick={lancer} disabled={roule}>
                {roule ? 'Le dé roule…' : 'Lancer le dé'}
              </button>
            ) : (
              <p className="de-attente">On attend {lanceur.nom}.</p>
            )}
            <p className="de-regle">
              Pair : un bonus · Impair : un malus. Il ne touche que {lanceur.nom}, sauf s'il joue sur le chronomètre.
            </p>
          </div>
        )}

        {carte && (
          <>
            <div className="de-tirage">
              {tirage.valeur && (
                <div className="de-resultat">
                  <Face valeur={tirage.valeur} />
                  <span>{tirage.valeur % 2 === 0 ? 'Pair' : 'Impair'}</span>
                </div>
              )}
              <article className={`de-carte ${carte.type}`}>
                <p className="de-carte-type">{carte.type === 'bonus' ? 'Bonus' : 'Malus'}</p>
                <svg className="de-carte-icone" viewBox="-20 -20 40 40" aria-hidden="true">
                  <path d={ICONES[carte.id]} />
                </svg>
                <h3>{carte.nom}</h3>
                <p>{carte.texte}</p>
                <p className="de-carte-pour">pour {lanceur.nom}</p>
              </article>
            </div>
            <div className="de-bas">
              <Consigne tirage={tirage} carte={carte.id} />
              {aMoi ? (
                <button className="de-suivant" onClick={() => terminer()}>
                  {tirage.file.length > 0 ? `Au tour de ${nomHeros(tirage.file[0])}` : 'Continuer'}
                </button>
              ) : (
                <p className="de-attente">On attend {lanceur.nom}.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
