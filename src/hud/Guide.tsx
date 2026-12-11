import { useEffect, useRef, useState } from 'react'
import { ETAPES, MOT_SECRET } from '../data'
import { ETAPE_FINALE, lettresConnues, useJeu } from '../store'
import { useDemo } from './Demo'

const ROMAINS = ['I', 'II', 'III']

const OBJECTIFS = [
  "Prenez au marché vos 3 cartes ingrédient : elles se ressemblent toutes, seuls vos alliés savent lesquelles, car ils les voient gravées sur leurs îles. Posées dans l'ordre I, II, III, leurs traits dessinent un symbole à redessiner sur la longue-vue. Une seule chance.",
  "Un objet manque dans chaque longue-vue. Vos alliés retournent vos cartes vérité et lisent leurs poèmes : scannez celle qui parle de votre objet. Une mauvaise carte déclenche un malus.",
  'Dernière épreuve : chacun répare son pont avec son jeu, grâce aux indices des autres. Parlez-vous !',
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
  const pret = useJeu((e) => e.commencee && !e.miseEnPlace && !e.tirage && e.statut === 'en-cours')
  const demo = useDemo((e) => e.active)
  const [vue, setVue] = useState(0)
  const visible = pret && vue !== etape && etape < ETAPE_FINALE
  const fermer = () => setVue(etape)

  useEffect(() => {
    if (!visible || !demo) return
    const t = setTimeout(() => setVue(etape), 7000)
    return () => clearTimeout(t)
  }, [visible, demo, etape])

  useEffect(() => {
    if (!visible) return
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') setVue(etape)
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [visible, etape])

  if (!visible) return null
  return (
    <div className="annonce" onClick={fermer} role="dialog" aria-label={`Étape ${ROMAINS[etape - 1]}`}>
      <div className="annonce-carte">
        <p className="annonce-sous">Étape {ROMAINS[etape - 1]} sur III</p>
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

function MotSecret() {
  const saisirMot = useJeu((e) => e.saisirMot)
  const lettres = useJeu((e) => e.lettres)
  const connues = lettresConnues(lettres)
  const [mot, setMot] = useState<string[]>(() => MOT_SECRET.split('').map(() => ''))
  const cases = useRef<(HTMLInputElement | null)[]>([])
  const complet = mot.every(Boolean)
  const valider = () => saisirMot(mot.join(''))

  useEffect(() => {
    const surMot = (ev: Event) => setMot(MOT_SECRET.split('').map((_, i) => (ev as CustomEvent<string>).detail[i] ?? ''))
    window.addEventListener('archipel-mot', surMot)
    return () => window.removeEventListener('archipel-mot', surMot)
  }, [])

  const ecrire = (i: number, valeur: string) => {
    const lettre = valeur.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase().slice(-1)
    setMot(mot.map((v, j) => (j === i ? lettre : v)))
    if (lettre) cases.current[i + 1]?.focus()
  }

  const touche = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && complet) valider()
    if (e.key === 'Backspace' && !mot[i]) cases.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft') cases.current[i - 1]?.focus()
    if (e.key === 'ArrowRight') cases.current[i + 1]?.focus()
  }

  return (
    <div className="guide-code">
      <p>
        <strong>Le mot secret.</strong> Posez toutes vos cartes lettres au pied du phare ({connues.length} sur {MOT_SECRET.length} gagnées). Ensemble, trouvez le mot qui les utilise toutes, puis tapez-le.
      </p>
      <div className="guide-code-champs guide-mot">
        {mot.map((l, i) => (
          <label key={i}>
            <span>{i + 1}</span>
            <input
              ref={(el) => {
                cases.current[i] = el
              }}
              value={l}
              onChange={(e) => ecrire(i, e.target.value)}
              onKeyDown={(e) => touche(i, e)}
              aria-label={`Lettre ${i + 1} du mot secret`}
              autoComplete="off"
              autoCapitalize="characters"
            />
          </label>
        ))}
      </div>
      <button className="guide-principal" disabled={!complet} onClick={valider}>
        Allumer le phare
      </button>
    </div>
  )
}

export default function Guide() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const finA = useJeu((e) => e.finA)
  const miseEnPlace = useJeu((e) => e.miseEnPlace)
  const tirage = useJeu((e) => e.tirage)
  const longueVue = useJeu((e) => e.longueVue)
  const final = useJeu((e) => e.etape >= ETAPE_FINALE)
  const demarrer = useJeu((e) => e.demarrer)
  const [dejaOuverte, setDejaOuverte] = useState(false)

  useEffect(() => {
    if (longueVue) setDejaOuverte(true)
  }, [longueVue])

  if (!commencee || statut !== 'en-cours' || miseEnPlace) return null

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
  else if (final) flot = <MotSecret />

  return (
    <>
      {flot && !longueVue && !tirage && (
        <section className="guide" aria-live="polite">
          {flot}
        </section>
      )}
      {!flot && !longueVue && !tirage && !dejaOuverte && <p className="astuce-figurine">Touche ta figurine sur le plateau pour ouvrir ta longue-vue.</p>}
      <Alerte />
      <Annonce />
    </>
  )
}
