import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { CARTES, HEROS, MOT_SECRET, OBJETS_MANQUANTS, RITUELS, destinataireCarte, type HerosId } from '../data'
import { CASES } from '../plateau'
import { useJeu } from '../store'

interface Pas {
  chapitre: string
  texte: string
  action?: () => void
  duree?: number
}

interface EtatDemo {
  active: boolean
  lancer: () => void
  quitter: () => void
}

export const useDemo = create<EtatDemo>((set) => ({
  active: false,
  lancer: () => {
    const jeu = useJeu.getState()
    jeu.nouvellePartie()
    jeu.changerDuree(40)
    jeu.lancerPartie()
    set({ active: true })
  },
  quitter: () => {
    if (enAttente !== null) window.clearTimeout(enAttente)
    enAttente = null
    useJeu.getState().ouvrirLongueVue(null)
    useJeu.getState().fermerCarte()
    set({ active: false })
  },
}))

const jeu = () => useJeu.getState()
const nom = (id: HerosId) => HEROS.find((h) => h.id === id)!.nom
const carte = (id: string) => CARTES.find((c) => c.id === id)!
const lecteur = (id: string) => nom(destinataireCarte(carte(id)))

function viser(index: number) {
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('archipel-viser', { detail: index })), 80)
}

function voir(heros: HerosId) {
  jeu().ouvrirLongueVue(heros)
}

function fermer() {
  jeu().ouvrirLongueVue(null)
  jeu().fermerCarte()
}

function choixAuto() {
  const e = jeu()
  switch (e.tirage?.carte) {
    case 'cristal':
      return Object.keys(e.jetons).slice(0, 2)
    case 'bouclier':
      return ['aria']
    case 'pont':
      return [CASES.find((c) => c.id.endsWith('-pont') && !e.effets.ponts.includes(c.id))!.id]
    default:
      return []
  }
}

function lancerDe(valeur: number) {
  fermer()
  jeu().lancerDe(valeur)
}

function appliquer() {
  if (jeu().tirage) jeu().terminerTirage(choixAuto())
}

let enAttente: number | null = null

function appliquerApres(ms: number) {
  enAttente = window.setTimeout(() => {
    enAttente = null
    appliquer()
  }, ms)
}

function rattraper() {
  if (enAttente === null) return
  window.clearTimeout(enAttente)
  enAttente = null
  appliquer()
}

function poserRituel(heros: HerosId) {
  RITUELS[heros].cartes.forEach((id, i) => jeu().deplacerIngredient(id, 0, 0, `rituel-${heros}-${i + 1}`))
}

function rituel(heros: HerosId, texte: string, reussi = true): Pas[] {
  return [
    { chapitre: E1, texte, action: () => poserRituel(heros), duree: 4500 },
    {
      chapitre: E1,
      texte: reussi
        ? `${nom(heros)} redessine le symbole sur sa longue-vue et valide : c'est juste, la lettre F s'affiche en grand.`
        : `${nom(heros)} se trompe en redessinant son symbole. Une seule chance : pas de lettre pour lui à cette étape, mais il passe quand même à la suite.`,
      action: () => {
        voir(heros)
        jeu().resoudre(heros, 1, reussi)
      },
      duree: 5000,
    },
  ]
}

function scan(heros: HerosId, lettre: string, texte: string): Pas[] {
  const id = `${heros}-${lettre}`
  return [
    {
      chapitre: E2,
      texte,
      action: () => {
        jeu().toucherCarte(id)
      },
      duree: 5000,
    },
    {
      chapitre: E2,
      texte: `${nom(heros)} scanne le QR code de la carte ${lettre}.`,
      action: () => jeu().scannerCarte(id),
      duree: 4500,
    },
  ]
}

function etape3(heros: HerosId, texte: string): Pas[] {
  return [
    { chapitre: E3, texte, action: () => voir(heros), duree: 4500 },
    { chapitre: E3, texte: `${nom(heros)} termine son jeu grâce aux indices de ses alliés et reçoit la lettre U.`, action: () => jeu().resoudre(heros, 3), duree: 3500 },
  ]
}

const E1 = 'Étape I · Réveiller son poste'
const E2 = "Étape II · L'objet manquant"
const E3 = 'Étape III · Le pont asymétrique'
const FIN = 'Le mot secret'

const SCRIPT: Pas[] = [
  {
    chapitre: 'Mise en place',
    texte: "Bienvenue dans une partie de démonstration. Quatre joueurs, un par île, autour d'un plateau physique et d'un phare. Chacun a son téléphone : sa « longue-vue ».",
    duree: 6000,
  },
  {
    chapitre: 'Mise en place',
    texte: "L'application montre un schéma du plateau : quatre lieux à recouvrir d'un jeton Brume, un par île, tirés au hasard. Les joueurs les recopient sur le vrai plateau.",
    duree: 7000,
  },
  {
    chapitre: 'Mise en place',
    texte: 'La brume est posée : le chronomètre commun démarre.',
    action: () => jeu().validerMiseEnPlace(),
    duree: 4000,
  },
  {
    chapitre: 'Tirage de dé',
    texte: "Avant chaque étape, un joueur lance le vrai dé et entre son résultat. Pair : une carte bonus. Impair : une carte malus.",
    duree: 6000,
  },
  {
    chapitre: 'Tirage de dé',
    texte: 'Ignis fait 4 : pair, un bonus.',
    action: () => lancerDe(4),
    duree: 4000,
  },
  {
    chapitre: 'Tirage de dé',
    texte: "La carte s'applique tout de suite. On lit la consigne à voix haute, puis on continue.",
    action: () => appliquerApres(3500),
    duree: 5000,
  },
  {
    chapitre: E1,
    texte: "Voici la longue-vue d'Ignis. À gauche, ce qu'il voit depuis le lieu de sa figurine. À droite, son énigme : 3 cartes ingrédient jaunes à trouver au marché.",
    action: () => voir('ignis'),
    duree: 7000,
  },
  {
    chapitre: E1,
    texte: "En faisant pivoter sa longue-vue, Ignis repère un minerai gravé du chiffre I. Ce n'est pas pour lui : Vespera doit poser son Minerai rouge sur son emplacement I. Il le lui dit à voix haute.",
    action: () => viser(0),
    duree: 7500,
  },
  {
    chapitre: E1,
    texte: 'Chez Vespera, une flamme gravée du chiffre I : la première carte d’Ignis. Les quatre joueurs explorent et se décrivent ce qu’ils voient.',
    action: () => {
      voir('vespera')
      viser(0)
    },
    duree: 6500,
  },
  ...rituel('ignis', "Ignis pose devant lui la Flamme en I, l'Engrenage en II et la Clé en III. Mis bout à bout, les traits des cartes dessinent un symbole."),
  ...rituel('vespera', "Vespera pose le Minerai, la Fleur et la Poussière d'étoile."),
  ...rituel('aria', "Aria pose l'Enclume, la Fiole et la Lune."),
  ...rituel('sombrelune', "Sombrelune pose l'Étoile, la Plume et la Couronne… bleues, et pas la couronne verte d'Aria.", false),
  {
    chapitre: 'Tirage de dé',
    texte: "Les quatre ont joué : l'étape II s'ouvre. Avant, Vespera lance le dé et fait 3 : impair, un malus.",
    action: () => lancerDe(3),
    duree: 5500,
  },
  {
    chapitre: 'Tirage de dé',
    texte: "L'Ombre frappe. On applique le malus et on continue.",
    action: () => appliquerApres(3500),
    duree: 5000,
  },
  {
    chapitre: E2,
    texte: `Dans la longue-vue d'Ignis, une silhouette clignote : il manque ${OBJETS_MANQUANTS.ignis.nom}.`,
    action: () => voir('ignis'),
    duree: 6500,
  },
  ...scan('ignis', 'B', `${lecteur('ignis-B')} retourne la carte jaune posée devant lui et lit son poème : il parle d'un marteau.`),
  {
    chapitre: E2,
    texte: 'Vespera cherche un chaudron, mais scanne la carte B, celle du grimoire. Mauvaise carte : un malus tombe aussitôt.',
    action: () => {
      fermer()
      jeu().scannerCarte('vespera-B')
    },
    duree: 6000,
  },
  { chapitre: E2, texte: "L'écran de la table montre la carte malus : on l'applique, puis Vespera retente sa chance.", action: () => appliquerApres(3000), duree: 4500 },
  ...scan('vespera', 'A', `${lecteur('vespera-A')} lit la carte A : un chaudron qui frémit et fume. C'est la bonne.`),
  ...scan('aria', 'C', `${lecteur('aria-C')} lit le poème du bouclier.`),
  ...scan('sombrelune', 'B', `${lecteur('sombrelune-B')} lit le poème du masque d'argent.`),
  {
    chapitre: 'Tirage de dé',
    texte: "Dernier lancer avant l'étape III : Aria fait 6, un bonus.",
    action: () => lancerDe(6),
    duree: 5000,
  },
  {
    chapitre: 'Tirage de dé',
    texte: 'Le bonus est appliqué.',
    action: () => appliquerApres(3000),
    duree: 4500,
  },
  ...etape3('ignis', "À l'étape III, chacun a un petit jeu sur son téléphone : Ignis place ses engrenages."),
  ...etape3('vespera', 'Vespera touche les cristaux dans le bon ordre.'),
  ...etape3('aria', 'Aria traverse les dalles sans tomber.'),
  ...etape3('sombrelune', "Sombrelune relie les étoiles dans l'ordre de l'histoire."),
  {
    chapitre: FIN,
    texte: "Chacun dit ses lettres : F à l'étape I, E à l'étape II, U à l'étape III. Sombrelune a raté sa première lettre, mais les autres l'ont.",
    action: () => fermer(),
    duree: 6500,
  },
  {
    chapitre: FIN,
    texte: `L'équipe prend les cartes ${MOT_SECRET.split('').join(', ')} dans la pile de lettres, forme le mot au pied du phare et le tape sur l'écran de la table.`,
    duree: 6000,
  },
  {
    chapitre: FIN,
    texte: "Le Grand Phare s'allume : victoire ! Si le chronomètre était tombé à zéro avant, la partie aurait été perdue.",
    action: () => {
      jeu().saisirMot(MOT_SECRET)
    },
    duree: 7000,
  },
]

function Deroule() {
  const quitter = useDemo((e) => e.quitter)
  const lunette = useJeu((e) => Boolean(e.longueVue))
  const [index, setIndex] = useState(0)
  const [enPause, setEnPause] = useState(false)
  const joue = useRef(-1)

  useEffect(() => {
    if (joue.current === index) return
    joue.current = index
    rattraper()
    SCRIPT[index]?.action?.()
  }, [index])

  useEffect(() => {
    if (enPause || index >= SCRIPT.length - 1) return
    const t = window.setTimeout(() => setIndex((i) => i + 1), SCRIPT[index].duree ?? 3000)
    return () => window.clearTimeout(t)
  }, [enPause, index])

  const pas = SCRIPT[index]
  const fin = index >= SCRIPT.length - 1
  return (
    <aside className={`demo${lunette ? ' demo-bas' : ''}`} aria-live="polite">
      <div className="demo-tete">
        <span>Démonstration</span>
        <span>
          {index + 1} / {SCRIPT.length}
        </span>
      </div>
      <p className="demo-chapitre">{pas.chapitre}</p>
      <p className="demo-texte">{pas.texte}</p>
      <div className="demo-barre">
        <span style={{ width: `${((index + 1) / SCRIPT.length) * 100}%` }} />
      </div>
      <div className="demo-boutons">
        {!fin && <button onClick={() => setEnPause((p) => !p)}>{enPause ? 'Reprendre' : 'Pause'}</button>}
        {!fin && <button onClick={() => setIndex((i) => Math.min(i + 1, SCRIPT.length - 1))}>Suivant</button>}
        <button onClick={quitter}>{fin ? 'Fermer' : 'Quitter'}</button>
      </div>
    </aside>
  )
}

export default function Demo() {
  const active = useDemo((e) => e.active)
  return active ? <Deroule /> : null
}
