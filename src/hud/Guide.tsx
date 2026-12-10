import { useEffect, useRef, useState } from 'react'
import { ETAPES, FRAGMENTS, HEROS, POUVOIRS, type Heros, type Symbole } from '../data'
import { INDICES } from '../longuevue/contenu'
import { QUAI, ciblesPouvoir, codeFinalPret, indicesCaches, nomEmplacement, prisDansLaBrume, rangDe, useJeu } from '../store'
import { EMPLACEMENTS } from '../plateau'

const ROMAINS = ['I', 'II', 'III', 'IV']

const OBJECTIFS = [
  "Chacun réveille son poste. Les réponses sont cachées sur les îles des autres : explorez vos lieux dans la longue-vue et dites ce que vous voyez. La brume ferme certains lieux : dissipez-la avec vos pouvoirs.",
  'Chacun lit sa phrase corrompue et demande à ses alliés de lire à voix haute les cartes vérité de sa couleur. Une fausse carte ajoute 1 jeton Brume sur le Quai.',
  "De nouveaux indices sont apparus, certains près des ponts encore dans la brume. Explorez, parlez-vous, et pensez à dégager vos ponts pour l'étape suivante.",
  "Le Quai s'ouvre : traversez votre pont pour y prendre votre fragment. Faites chacun votre offrande, encastrez les fragments au pied du phare et dégagez le Quai de sa brume.",
]

function Alerte() {
  const alerte = useJeu((e) => e.alerte)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!alerte) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 4200)
    return () => clearTimeout(t)
  }, [alerte])

  if (!alerte || !visible) return null
  return (
    <p className="alerte-bulle" role="status" key={alerte.id}>
      {alerte.texte}
    </p>
  )
}

function Annonce() {
  const etape = useJeu((e) => e.etape)
  const [visible, setVisible] = useState(false)
  const premier = useRef(true)

  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 2400)
    return () => clearTimeout(t)
  }, [etape])

  if (!visible) return null
  return (
    <div className="annonce" style={{ '--couleur': '#f2e3b8' } as React.CSSProperties} aria-hidden="true">
      <p className="annonce-sous">Toute l'équipe a réussi · étape {ROMAINS[etape - 1]}</p>
      <p className="annonce-titre">{ETAPES[etape - 1].titre}</p>
    </div>
  )
}

function Ciblage() {
  const ciblage = useJeu((e) => e.ciblage)
  const accorderVision = useJeu((e) => e.accorderVision)
  const terminerPouvoir = useJeu((e) => e.terminerPouvoir)
  const retirerAvecPouvoir = useJeu((e) => e.retirerAvecPouvoir)
  const etat = useJeu()
  if (!ciblage) return null
  const heros = HEROS.find((h) => h.id === ciblage.heros)!
  const pouvoir = POUVOIRS[heros.id]
  const dejaUtilise = ciblage.restant < pouvoir.retrait

  return (
    <div className="guide-ciblage" style={{ '--couleur': heros.couleur } as React.CSSProperties}>
      <p>
        <strong>
          {heros.nom} · {pouvoir.nom}
        </strong>{' '}
        {pouvoir.cible === 'allie'
          ? 'À quel allié prêter ta vision ? Il pourra observer un lieu de son île caché par la brume.'
          : `Choisis où retirer la brume, ici ou en cliquant une pile entourée de vert sur le plateau (encore ${ciblage.restant} jeton${ciblage.restant > 1 ? 's' : ''}).`}
      </p>
      <div className="guide-boutons">
        {pouvoir.cible === 'allie' &&
          HEROS.filter((h) => h.id !== heros.id).map((h) => (
            <button
              key={h.id}
              className="guide-ile"
              style={{ '--couleur': h.couleur } as React.CSSProperties}
              onClick={() => accorderVision(h.id)}
              disabled={indicesCaches(etat, h.id).length === 0}
              title={indicesCaches(etat, h.id).length === 0 ? `Aucun indice de ${h.nom} n'est caché par la brume.` : undefined}
            >
              {h.nom}
            </button>
          ))}
        {pouvoir.cible !== 'allie' &&
          ciblesPouvoir(etat.jetons, heros.id).map((id) => {
            const lieu = EMPLACEMENTS[id]
            const ile = HEROS.find((h) => h.id === lieu.ile)
            return (
              <button
                key={id}
                className="guide-ile"
                style={{ '--couleur': ile?.couleur ?? '#c9a14e' } as React.CSSProperties}
                onClick={() => retirerAvecPouvoir(id)}
              >
                {lieu.nom} · {etat.jetons[id]}
              </button>
            )
          })}
        <button onClick={terminerPouvoir}>{dejaUtilise ? 'Terminer' : 'Annuler'}</button>
      </div>
    </div>
  )
}

const SYMBOLES: { id: Symbole; nom: string }[] = FRAGMENTS.map((f) => ({ id: f.id, nom: f.nom }))
const POINTS = ['Nord', 'Est', 'Sud', 'Ouest']

function CodeFinal({ code, setCode }: { code: (Symbole | '')[]; setCode: (c: (Symbole | '')[]) => void }) {
  const saisirCode = useJeu((e) => e.saisirCode)
  return (
    <div className="guide-code">
      <p>
        <strong>Les quatre fragments sont en place.</strong> Lisez les gravures autour du phare et saisissez la séquence, du Nord à l'Ouest.
      </p>
      <div className="guide-code-champs">
        {POINTS.map((p, i) => (
          <label key={p}>
            <span>{p}</span>
            <select value={code[i]} onChange={(e) => setCode(code.map((v, j) => (j === i ? (e.target.value as Symbole) : v)))}>
              <option value="">—</option>
              {SYMBOLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button className="guide-principal" disabled={code.includes('')} onClick={() => saisirCode(code as Symbole[])}>
          Allumer le phare
        </button>
      </div>
    </div>
  )
}

function CarteHeros({ heros }: { heros: Heros }) {
  const etat = useJeu()
  const etape = etat.etape
  const surQuai = rangDe(heros.id, etat.figurines[heros.id]) === QUAI
  const resolu = Boolean(etat.resolues[`${heros.id}-${etape}`])
  const pouvoir = POUVOIRS[heros.id]
  const actif = etat.pouvoirs[heros.id]
  const fragment = FRAGMENTS.find((f) => f.ile === heros.id)!
  const encastre = Boolean(etat.fragments[fragment.id].encoche)
  const liste = INDICES[etape][heros.id]
  const trouves = liste.filter((_, i) => etat.notes[`${heros.id}-${etape}-${i}`]).length
  const caches = indicesCaches(etat, heros.id).length

  const enigme = resolu ? { texte: 'Énigme résolue', classe: 'fait' } : { texte: 'Énigme à résoudre', classe: 'actuel' }
  let chemin: { texte: string; classe: string } | null = null
  if (prisDansLaBrume(etat, heros.id)) chemin = { texte: 'Pris dans la brume : longue-vue voilée', classe: 'bloque' }
  else if (etape === 4 && surQuai) chemin = encastre ? { texte: 'Fragment encastré au phare', classe: 'fait' } : { texte: 'Peut encastrer son fragment', classe: 'actuel' }
  else if (caches > 0) chemin = { texte: `${caches} indice${caches > 1 ? 's' : ''} sous la brume`, classe: 'bloque' }
  else if (liste.length > 0) chemin = { texte: `Indices repérés : ${trouves} / ${liste.length}`, classe: trouves === liste.length ? 'fait' : 'actuel' }

  return (
    <li className="equipe-heros" style={{ '--couleur': heros.couleur } as React.CSSProperties}>
      <header>
        <span className="equipe-pastille">{heros.nom[0]}</span>
        <div>
          <strong>{heros.nom}</strong>
          <span>{surQuai ? 'Sur le Quai du Phare' : `${nomEmplacement(heros.id, etat.figurines[heros.id])} · ${heros.ile}`}</span>
        </div>
      </header>
      <ul className="equipe-etats">
        <li className={enigme.classe}>{enigme.texte}</li>
        {chemin && <li className={chemin.classe}>{chemin.texte}</li>}
      </ul>
      <div className="equipe-actions">
        <button onClick={() => etat.ouvrirLongueVue(heros.id)}>Longue-vue</button>
        <button
          className={`equipe-pouvoir${actif ? ' actif' : ''}`}
          onClick={() => etat.utiliserPouvoir(heros.id)}
          disabled={!actif || Boolean(etat.ciblage)}
          title={`${pouvoir.texte}${actif ? '' : ' Se recharge quand ce héros résout une énigme.'}`}
        >
          <span>{pouvoir.nom}</span>
          <small>{actif ? 'Carte face visible · jouer' : 'Carte retournée'}</small>
        </button>
      </div>
    </li>
  )
}

export default function Guide() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const finA = useJeu((e) => e.finA)
  const etape = useJeu((e) => e.etape)
  const longueVue = useJeu((e) => e.longueVue)
  const ciblage = useJeu((e) => e.ciblage)
  const code = useJeu(codeFinalPret)
  const demarrer = useJeu((e) => e.demarrer)
  const [saisie, setSaisie] = useState<(Symbole | '')[]>(['', '', '', ''])

  if (!commencee || statut !== 'en-cours') return null

  return (
    <>
      <section className={`guide${longueVue ? ' guide-cache' : ''}`} aria-live="polite">
        <header className="guide-objectif">
          <span className="guide-numero">{ROMAINS[etape - 1]}</span>
          <div>
            <p className="guide-sous">Étape {ROMAINS[etape - 1]} sur IV · tout le monde joue en même temps</p>
            <h2>{ETAPES[etape - 1].titre}</h2>
          </div>
        </header>

        {!finA ? (
          <div className="guide-pause">
            <p>La partie est en pause.</p>
            <button className="guide-principal" onClick={demarrer}>
              Reprendre
            </button>
          </div>
        ) : ciblage ? (
          <Ciblage />
        ) : code ? (
          <CodeFinal code={saisie} setCode={setSaisie} />
        ) : (
          <p className="guide-texte">{OBJECTIFS[etape - 1]}</p>
        )}

        <ol className="equipe">
          {HEROS.map((h) => (
            <CarteHeros key={h.id} heros={h} />
          ))}
        </ol>
      </section>
      <Alerte />
      <Annonce />
    </>
  )
}
