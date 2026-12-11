import { useEffect, useState } from 'react'
import { HEROS, type IdCarteOmbre } from '../data'
import { CASES } from '../plateau'
import { carteOmbre, nomHeros, ordreDes, useJeu, type Tirage as EtatTirage } from '../store'
import { Schema } from './MiseEnPlace'

function nomLieu(id: string) {
  return CASES.find((c) => c.id === id)?.nom ?? id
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
      return tirage.cibles.length ? <p>{lanceur} retire le jeton de {tirage.cibles.map(nomLieu).join(' et ')}.</p> : null
    case 'pont':
      return <p>Si le pont de {lanceur} est dans la brume, retirez son jeton.</p>
    case 'envahissante':
      if (protege) return <p>Le bouclier de {lanceur} arrête la brume : rien à poser.</p>
      return tirage.cibles.length ? <p>{lanceur} pose un jeton Brume sur : {tirage.cibles.map(nomLieu).join(' et ')}.</p> : <p>Aucun lieu libre : la brume se dissipe d'elle-même.</p>
    case 'effondre':
      if (protege) return <p>Le bouclier de {lanceur} tient le pont debout.</p>
      return tirage.cibles[0] ? <p>{lanceur} pose un jeton Brume sur {nomLieu(tirage.cibles[0])}.</p> : null
    case 'tempete':
      return <p>{lanceur} recule sa figurine d'un lieu.</p>
    default:
      return <p>L'effet s'affiche dans la longue-vue de {lanceur}.</p>
  }
}

export default function Tirage() {
  const tirage = useJeu((e) => (e.statut === 'en-cours' && !e.longueVue && !e.carteLue ? e.tirage : null))
  const jetons = useJeu((e) => e.jetons)
  const lancerDe = useJeu((e) => e.lancerDe)
  const terminer = useJeu((e) => e.terminerTirage)
  const [vise, setVise] = useState<number | null>(null)

  useEffect(() => {
    const surDe = (ev: Event) => setVise((ev as CustomEvent<number>).detail)
    window.addEventListener('archipel-de', surDe)
    return () => window.removeEventListener('archipel-de', surDe)
  }, [])

  useEffect(() => setVise(null), [tirage?.heros, tirage?.etape, tirage?.source])

  if (!tirage) return null
  const lanceur = HEROS.find((h) => h.id === tirage.heros)!
  const carte = tirage.carte ? carteOmbre(tirage.carte) : null
  const deplacements = [...tirage.derive, ...tirage.releve.map((de) => ({ de, vers: null }))]
  const ordre = ordreDes(tirage.etape)
  const rang = ordre.length - tirage.file.length - 1

  return (
    <div className="ecran-table" role="dialog" aria-modal="true" aria-labelledby="tirage-titre">
      <div className="ecran-carte" style={{ '--couleur': lanceur.couleur } as React.CSSProperties}>
        <p className="ecran-sur">{tirage.source === 'erreur' ? 'Mauvaise carte vérité' : `Avant l'étape ${tirage.etape}`}</p>
        <h2 id="tirage-titre">{tirage.source === 'erreur' ? "L'Ombre frappe" : 'Chacun lance le dé'}</h2>

        {tirage.source === 'de' && (
          <ol className="tirage-ordre" aria-label="Ordre des lancers">
            {ordre.map((id, i) => {
              const h = HEROS.find((x) => x.id === id)!
              return (
                <li key={id} className={i < rang ? 'fait' : i === rang ? 'actuel' : ''} style={{ '--couleur': h.couleur } as React.CSSProperties} aria-current={i === rang ? 'step' : undefined}>
                  <span aria-hidden="true" />
                  {h.nom}
                </li>
              )
            })}
          </ol>
        )}

        {deplacements.length > 0 && (
          <div className="tirage-derive">
            <Schema jetons={jetons} marques={deplacements.map((d) => d.vers ?? '')} />
            <ul>
              {deplacements.map((d, i) => (
                <li key={i}>{d.vers ? `La brume dérive : déplacez le jeton de ${nomLieu(d.de)} vers ${nomLieu(d.vers)}.` : `Le pont se relève : retirez le jeton de ${nomLieu(d.de)}.`}</li>
              ))}
            </ul>
          </div>
        )}

        {!carte && (
          <>
            <p className="tirage-qui">
              <span className="tirage-pastille" aria-hidden="true" />
              {lanceur.nom} lance le dé pour sa longue-vue, puis entre le résultat.
            </p>
            <p className="ecran-petit">Pair : un bonus. Impair : un malus. L'application vous dit lequel. Il ne touche que {lanceur.nom}, sauf s'il joue sur le chronomètre.</p>
            <div className="tirage-faces" role="group" aria-label={`Résultat du dé de ${lanceur.nom}`}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button key={n} className={vise === n ? 'vise' : ''} onClick={() => lancerDe(n)} aria-label={`Le dé affiche ${n}`}>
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
                {carte.type === 'bonus' ? 'Bonus' : 'Malus'} pour {lanceur.nom}
              </p>
              <h3>{carte.nom}</h3>
              <p>{carte.texte}</p>
            </article>
            <Consigne tirage={tirage} carte={carte.id} />
            <button className="principal" onClick={() => terminer()}>
              {tirage.file.length > 0 ? `Au tour de ${nomHeros(tirage.file[0])}` : 'Continuer'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
