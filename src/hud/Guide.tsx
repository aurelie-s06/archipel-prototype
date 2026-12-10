import { useEffect, useState } from 'react'
import { ETAPES, FRAGMENTS, HEROS, POUVOIRS, type Symbole } from '../data'
import { ciblesPouvoir, codeFinalPret, indicesCaches, useJeu } from '../store'
import { EMPLACEMENTS } from '../plateau'
import { useDemo } from './Demo'

const ROMAINS = ['I', 'II', 'III', 'IV']

const OBJECTIFS = [
  "Chacun doit poser 3 cartes du marché sur ses emplacements I, II, III, mais ce sont les autres qui les voient sur leurs îles. Touchez votre figurine, explorez vos lieux et dites à voix haute ce que vous voyez. La brume bloque des lieux : jouez vos cartes pouvoir.",
  "Chacun lit sa phrase corrompue. Ses alliés retournent les cartes vérité de sa couleur posées devant eux (cliquez une carte sur la table) et les lisent à voix haute. Il scanne celle qui guérit sa phrase : une fausse carte ajoute 1 jeton Brume sur le Quai.",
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
  const commencee = useJeu((e) => e.commencee)
  const demo = useDemo((e) => e.active)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!commencee) return
    setVisible(true)
    if (!demo) return
    const t = setTimeout(() => setVisible(false), 7000)
    return () => clearTimeout(t)
  }, [etape, commencee, demo])

  useEffect(() => {
    if (!visible) return
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') setVisible(false)
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [visible])

  if (!visible) return null
  return (
    <div className="annonce" onClick={() => setVisible(false)} role="dialog" aria-label={`Étape ${ROMAINS[etape - 1]}`}>
      <div className="annonce-carte">
        <p className="annonce-sous">Étape {ROMAINS[etape - 1]} sur IV</p>
        <p className="annonce-titre">{ETAPES[etape - 1].titre}</p>
        <p className="annonce-texte">{OBJECTIFS[etape - 1]}</p>
        {!demo && (
          <button className="annonce-ok" autoFocus>
            C'est parti
          </button>
        )}
      </div>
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

export default function Guide() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const finA = useJeu((e) => e.finA)
  const longueVue = useJeu((e) => e.longueVue)
  const ciblage = useJeu((e) => e.ciblage)
  const code = useJeu(codeFinalPret)
  const demarrer = useJeu((e) => e.demarrer)
  const [saisie, setSaisie] = useState<(Symbole | '')[]>(['', '', '', ''])
  const [dejaOuverte, setDejaOuverte] = useState(false)

  useEffect(() => {
    if (longueVue) setDejaOuverte(true)
  }, [longueVue])

  if (!commencee || statut !== 'en-cours') return null

  let flot: React.ReactNode = null
  if (!finA)
    flot = (
      <div className="guide-pause">
        <p>La partie est en pause.</p>
        <button className="guide-principal" onClick={demarrer}>
          Reprendre
        </button>
      </div>
    )
  else if (ciblage) flot = <Ciblage />
  else if (code) flot = <CodeFinal code={saisie} setCode={setSaisie} />

  return (
    <>
      {flot && !longueVue && (
        <section className="guide" aria-live="polite">
          {flot}
        </section>
      )}
      {!flot && !longueVue && !dejaOuverte && <p className="astuce-figurine">Touche ta figurine sur le plateau pour ouvrir ta longue-vue.</p>}
      <Alerte />
      <Annonce />
    </>
  )
}
