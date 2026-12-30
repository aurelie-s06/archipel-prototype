import { useEffect, useRef, useState } from 'react'
import { ETAPES, HEROS, MOT_SECRET, lettreDe } from '../data'
import { useMoi } from '../reseau'
import { ETAPE_FINALE, useJeu } from '../store'

const ROMAINS = ['I', 'II', 'III']

const OBJECTIFS = [
  "Ouvre ta longue-vue et décris à tes alliés tout ce que tu y vois. Chez eux, tes trois ingrédients portent ta marque, et les bougies allumées donnent leur ordre. Méfie-toi des imitations de l'Ombre. Prends tes cartes au marché, puis redessine le symbole formé par leurs traits. Une seule chance.",
  "Avance ta figurine d'un lieu : un objet a disparu. Tes alliés te lisent chacun un poème ; choisis la carte de celui qui parle de ton objet. Une mauvaise carte déclenche un malus.",
  "Avance encore d'un lieu. Chacun répare son île avec son petit jeu, grâce aux indices des autres. Parlez-vous !",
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
    <p className={`alerte-bulle${alerte.bonne ? ' bonne' : ''}`} role="status" key={alerte.id}>
      {alerte.texte}
    </p>
  )
}

function Annonce() {
  const etape = useJeu((e) => e.etape)
  const pret = useJeu((e) => e.commencee && !e.miseEnPlace && !e.tirage && e.statut === 'en-cours')
  const [vue, setVue] = useState(0)
  const visible = pret && vue !== etape && etape < ETAPE_FINALE
  const fermer = () => setVue(etape)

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
        <button className="annonce-ok" autoFocus>
            C'est parti
          </button>
      </div>
    </div>
  )
}

function MotSecret() {
  const saisirMot = useJeu((e) => e.saisirMot)
  const ecrireMot = useJeu((e) => e.ecrireMot)
  const lettres = useJeu((e) => e.lettres)
  const mot = useJeu((e) => e.mot)
  const cases = useRef<(HTMLInputElement | null)[]>([])
  const complet = mot.every(Boolean)
  const valider = () => saisirMot(mot.join(''))

  const restantes = [...mot]
  const tuiles = HEROS.flatMap((h) =>
    ETAPES.flatMap((_, i) => {
      if (!lettres[`${h.id}-${i + 1}`]) return []
      const lettre = lettreDe(h.id, i + 1)
      const place = restantes.indexOf(lettre)
      if (place >= 0) restantes[place] = ''
      return [{ cle: `${h.id}-${i}`, lettre, couleur: h.couleur, nom: h.nom, place }]
    }),
  )

  const ecrire = (i: number, valeur: string) => {
    const lettre = valeur.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase().slice(-1)
    ecrireMot({ [i]: lettre })
    if (lettre) cases.current[i + 1]?.focus()
  }

  const poser = (lettre: string, place: number) => {
    if (place >= 0) return ecrireMot({ [place]: '' })
    const libre = mot.indexOf('')
    if (libre >= 0) ecrireMot({ [libre]: lettre })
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
        <strong>Le mot secret.</strong> Voici toutes vos lettres ({tuiles.length} sur {MOT_SECRET.length}). Ensemble, trouvez le mot qui les utilise toutes. Cliquez sur une lettre pour la placer, ou tapez au clavier : tout le monde voit la même chose.
      </p>
      <div className="guide-tuiles" role="group" aria-label="Les lettres de l'équipe">
        {tuiles.map((t) => (
          <button key={t.cle} className={t.place >= 0 ? 'posee' : ''} style={{ '--couleur': t.couleur } as React.CSSProperties} onClick={() => poser(t.lettre, t.place)} aria-label={`Lettre ${t.lettre}, gagnée par ${t.nom}${t.place >= 0 ? ', placée' : ''}`}>
            {t.lettre}
          </button>
        ))}
      </div>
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
      <div className="guide-mot-bas">
        <button onClick={() => ecrireMot(Object.fromEntries(mot.map((_, i) => [i, ''])))}>Tout enlever</button>
        <button className="guide-principal" disabled={!complet} onClick={valider}>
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
  const miseEnPlace = useJeu((e) => e.miseEnPlace)
  const tirage = useJeu((e) => e.tirage)
  const longueVue = useJeu((e) => e.longueVue)
  const final = useJeu((e) => e.etape >= ETAPE_FINALE)
  const demarrer = useJeu((e) => e.demarrer)
  const [dejaOuverte, setDejaOuverte] = useState(false)
  const moi = useMoi()

  useEffect(() => {
    if (longueVue) setDejaOuverte(true)
  }, [longueVue])

  if (!commencee || statut !== 'en-cours' || miseEnPlace) return null

  let flot: React.ReactNode = null
  if (!finA && !moi)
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
      {!flot && !longueVue && !tirage && !dejaOuverte && !moi && <p className="astuce-figurine">Touche ta figurine sur le plateau pour ouvrir ta longue-vue.</p>}
      <Alerte />
      <Annonce />
    </>
  )
}
