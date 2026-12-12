import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { CARTES, HEROS, MOT_SECRET, OBJETS_MANQUANTS, RITUELS, destinataireCarte, lettreDe, type HerosId, type IdCarteOmbre } from '../data'
import { carteOmbre, ordreDes, useJeu } from '../store'

interface Pas {
  chapitre: string
  texte: string | (() => string)
  action?: () => void
}

interface EtatDemo {
  active: boolean
  lancer: () => void
  quitter: () => void
}

export const useDemo = create<EtatDemo>((set) => ({
  active: false,
  lancer: () => {
    annuler()
    const jeu = useJeu.getState()
    jeu.nouvellePartie()
    jeu.changerDuree(40)
    jeu.lancerPartie()
    set({ active: true })
  },
  quitter: () => {
    annuler()
    useJeu.getState().ouvrirLongueVue(null)
    useJeu.getState().fermerCarte()
    set({ active: false })
  },
}))

const jeu = () => useJeu.getState()
const nom = (id: HerosId) => HEROS.find((h) => h.id === id)!.nom
const carte = (id: string) => CARTES.find((c) => c.id === id)!
const lecteur = (id: string) => nom(destinataireCarte(carte(id)))

function viser(index: number, delai = 80) {
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('archipel-viser', { detail: index })), delai)
}

const FEMININ: Partial<Record<HerosId, true>> = { vespera: true, aria: true }
const pronom = (id: HerosId) => (FEMININ[id] ? 'elle' : 'lui')
const sujet = (id: HerosId) => (FEMININ[id] ? 'elle' : 'il')
const recoit = (heros: HerosId, etape: number) => `la lettre ${lettreDe(heros, etape)} s'affiche en grand. ${nom(heros)} prend la carte ${lettreDe(heros, etape)} dans la pile et la garde devant ${pronom(heros)}.`

function voir(heros: HerosId) {
  jeu().ouvrirLongueVue(heros)
}

function fermer() {
  jeu().ouvrirLongueVue(null)
  jeu().fermerCarte()
}

function appliquer() {
  if (jeu().tirage?.carte) jeu().terminerTirage()
}

const enAttente: { id: number; action: () => void }[] = []

function plusTard(action: () => void, ms: number) {
  const tache = { id: 0, action }
  tache.id = window.setTimeout(() => {
    enAttente.splice(enAttente.indexOf(tache), 1)
    action()
  }, ms)
  enAttente.push(tache)
}

function rattraper() {
  for (const tache of enAttente.splice(0)) {
    window.clearTimeout(tache.id)
    tache.action()
  }
  appliquer()
}

function annuler() {
  for (const tache of enAttente.splice(0)) window.clearTimeout(tache.id)
}

function poserRituel(heros: HerosId) {
  RITUELS[heros].cartes.forEach((id, i) => jeu().deplacerIngredient(id, 0, 0, `rituel-${heros}-${i + 1}`))
}

function rituel(heros: HerosId, texte: string, reussi = true): Pas[] {
  return [
    {
      chapitre: E1,
      texte,
      action: () => {
        fermer()
        poserRituel(heros)
      },
    },
    {
      chapitre: E1,
      texte: reussi
        ? `${nom(heros)} redessine le symbole sur sa longue-vue et valide : c'est juste, ${recoit(heros, 1)}`
        : `${nom(heros)} se trompe en redessinant son symbole. Une seule chance : pas de lettre pour ${pronom(heros)} à cette étape, mais ${sujet(heros)} passe quand même à la suite.`,
      action: () => {
        voir(heros)
        jeu().resoudre(heros, 1, reussi)
      },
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
    },
    {
      chapitre: E2,
      texte: `${nom(heros)} scanne le QR code de la carte ${lettre} : c'est le bon poème, ${recoit(heros, 2)}`,
      action: () => jeu().scannerCarte(id),
    },
  ]
}

function des(etape: number, lancers: [number, IdCarteOmbre][]): Pas[] {
  return ordreDes(etape).map((heros, i) => {
    const [valeur, impose] = lancers[i]
    return {
      chapitre: 'Tirage de dé',
      texte: () => {
        const t = jeu().tirage
        if (!t?.carte || t.heros !== heros) return `${nom(heros)} lance le vrai dé : ${sujet(heros)} fait ${valeur}, et l'entre sur l'écran de la table.`
        const carte = carteOmbre(t.carte)
        return `${nom(heros)} fait ${valeur} : ${carte.type === 'bonus' ? 'pair, un bonus' : 'impair, un malus'}. L'application lui annonce « ${carte.nom} ». ${carte.texte}`
      },
      action: () => {
        fermer()
        window.dispatchEvent(new CustomEvent('archipel-de', { detail: valeur }))
        plusTard(() => jeu().lancerDe(valeur, impose), 1300)
      },
    }
  })
}

function etape3(heros: HerosId, texte: string): Pas[] {
  return [
    { chapitre: E3, texte, action: () => voir(heros) },
    { chapitre: E3, texte: `${nom(heros)} termine son jeu grâce aux indices de ses alliés : ${recoit(heros, 3)}`, action: () => jeu().resoudre(heros, 3) },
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
  },
  {
    chapitre: 'Mise en place',
    texte: "L'application montre un schéma du plateau : quatre lieux à recouvrir d'un jeton Brume, un par île, tirés au hasard. Les joueurs les recopient sur le vrai plateau.",
  },
  {
    chapitre: 'Mise en place',
    texte: 'La brume est posée : le chronomètre commun démarre.',
    action: () => jeu().validerMiseEnPlace(),
  },
  {
    chapitre: 'Tirage de dé',
    texte: "Avant chaque étape, chaque joueur lance le vrai dé et entre son résultat. L'application annonce alors un bonus si c'est pair, un malus si c'est impair, et lequel. Il ne touche que sa longue-vue et son île, sauf s'il joue sur le chronomètre : là, c'est pour toute l'équipe.",
  },
  ...des(1, [[4, 'boussole'], [3, 'effondre'], [6, 'cristal'], [2, 'sablier']]),
  {
    chapitre: E1,
    texte: "Voici la longue-vue d'Ignis. À gauche, ce qu'il voit depuis son premier lieu, la Fonderie : à l'étape I, tout se passe là. À droite, son énigme : 3 cartes ingrédient à trouver au marché, parmi 15 qui se ressemblent toutes, et la carte que son dé lui a donnée.",
    action: () => voir('ignis'),
  },
  {
    chapitre: E1,
    texte: "En faisant pivoter sa longue-vue, Ignis repère un minerai gravé du chiffre I. Ce n'est pas pour lui : Vespera doit poser le Minerai sur son emplacement I. Il le lui dit à voix haute.",
    action: () => viser(0),
  },
  {
    chapitre: E1,
    texte: "En continuant de pivoter, toujours depuis la Fonderie, il trouve une enclume marquée I : c'est pour Aria. Puis une étoile pour Sombrelune. Les trois indices de son île sont tous dans ce premier lieu, un pour chaque allié.",
    action: () => viser(1),
  },
  {
    chapitre: E1,
    texte: 'Chez Vespera, une flamme gravée du chiffre I : la première carte d’Ignis. Les quatre joueurs explorent et se décrivent ce qu’ils voient.',
    action: () => {
      voir('vespera')
      viser(0)
    },
  },
  ...rituel('ignis', "Ignis pose devant lui la Flamme en I, l'Engrenage en II et la Clé en III. Mis bout à bout, les traits des cartes dessinent un symbole."),
  ...rituel('vespera', "Vespera pose le Minerai, la Fleur et la Poussière d'étoile."),
  ...rituel('aria', "Aria pose l'Enclume, la Fiole et la Lune."),
  ...rituel('sombrelune', "Sombrelune pose l'Étoile, la Plume et la Couronne, mais recopie les traits de travers.", false),
  {
    chapitre: 'Tirage de dé',
    texte: "Les quatre ont joué : l'étape II s'ouvre. Nouveau tour de dé, cette fois en commençant par Vespera.",
    action: () => fermer(),
  },
  ...des(2, [[3, 'envahissante'], [5, 'temps'], [4, 'bouclier'], [1, 'temps']]),
  {
    chapitre: E2,
    texte: "L'étape II se joue dans un nouveau lieu. Chacun avance son pion d'un cran : Ignis touche « L'Atelier » dans sa longue-vue et déplace sa figurine sur le plateau. Les autres en font autant.",
    action: () => {
      for (const h of HEROS) jeu().deplacerFigurine(h.id, `${h.id}-2`)
      voir('ignis')
    },
  },
  {
    chapitre: E2,
    texte: `Nouvelle scène, et quelque chose cloche : une silhouette clignote dans l'Atelier. Il manque ${OBJETS_MANQUANTS.ignis.nom}.`,
    action: () => voir('ignis'),
  },
  ...scan('ignis', 'B', `${lecteur('ignis-B')} retourne la carte jaune posée devant ${pronom(destinataireCarte(carte('ignis-B')))} et lit son poème : il parle d'un marteau.`),
  {
    chapitre: E2,
    texte: () => {
      const t = jeu().tirage
      const malus = t?.source === 'erreur' && t.carte ? ` L'écran de la table annonce aussitôt un malus pour elle : « ${carteOmbre(t.carte).nom} ».` : ''
      return `Vespera cherche un chaudron, mais scanne la carte B, celle du grimoire. Mauvaise carte !${malus} Elle retentera sa chance.`
    },
    action: () => {
      fermer()
      jeu().scannerCarte('vespera-B', 'presage')
    },
  },
  ...scan('vespera', 'A', `${lecteur('vespera-A')} lit la carte A : un chaudron qui frémit et fume. C'est la bonne.`),
  ...scan('aria', 'C', `${lecteur('aria-C')} lit le poème du bouclier.`),
  ...scan('sombrelune', 'B', `${lecteur('sombrelune-B')} lit le poème du masque d'argent.`),
  {
    chapitre: 'Tirage de dé',
    texte: "Dernier tour de dé avant l'étape III, en commençant par Aria.",
    action: () => fermer(),
  },
  ...des(3, [[6, 'pont'], [2, 'boussole'], [5, 'effondre'], [4, 'sablier']]),
  {
    chapitre: E3,
    texte: "Pour l'étape III, chacun avance encore d'un lieu. Ignis arrive à la Cheminée : les indices de ses alliés y sont cachés, comme les siens chez eux.",
    action: () => {
      for (const h of HEROS) jeu().deplacerFigurine(h.id, `${h.id}-3`)
      voir('ignis')
      viser(0, 700)
    },
  },
  ...etape3('ignis', "Chacun a aussi un petit jeu sur son téléphone : Ignis place ses engrenages, grâce aux schémas que ses alliés lui décrivent."),
  ...etape3('vespera', 'Vespera touche les cristaux dans le bon ordre.'),
  ...etape3('aria', 'Aria traverse les dalles sans tomber.'),
  ...etape3('sombrelune', "Sombrelune relie les étoiles dans l'ordre de l'histoire."),
  {
    chapitre: FIN,
    texte: `Chacun met ses cartes lettres en commun. Sombrelune a raté sa première lettre : l'équipe n'en a que onze, ${HEROS.flatMap((h) => [1, 2, 3].filter((e) => h.id !== 'sombrelune' || e !== 1).map((e) => lettreDe(h.id, e))).join(' ')}, et doit trouver un mot de douze lettres.`,
    action: () => fermer(),
  },
  {
    chapitre: FIN,
    texte: `Les joueurs déplacent les cartes, essaient des débuts de mots… et trouvent ${MOT_SECRET}, en devinant le ${lettreDe('sombrelune', 1)} qui manquait. Ils le tapent sur l'écran de la table.`,
    action: () => window.dispatchEvent(new CustomEvent('archipel-mot', { detail: MOT_SECRET })),
  },
  {
    chapitre: FIN,
    texte: "Le Grand Phare s'allume : victoire ! Si le chronomètre était tombé à zéro avant, la partie aurait été perdue.",
    action: () => {
      jeu().saisirMot(MOT_SECRET)
    },
  },
]

function rejouer(jusque: number) {
  useDemo.getState().lancer()
  for (let k = 0; k <= jusque; k++) {
    rattraper()
    SCRIPT[k].action?.()
  }
}

function Deroule() {
  const quitter = useDemo((e) => e.quitter)
  const [index, setIndex] = useState(0)
  const joue = useRef(-1)
  const fin = index >= SCRIPT.length - 1
  const aller = (pas: number) => setIndex((i) => Math.min(Math.max(i + pas, 0), SCRIPT.length - 1))

  useEffect(() => {
    if (joue.current === index) return
    if (index === joue.current + 1) {
      rattraper()
      SCRIPT[index]?.action?.()
    } else {
      rejouer(index)
    }
    joue.current = index
  }, [index])

  useEffect(() => {
    const surTouche = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLInputElement) return
      if (ev.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, SCRIPT.length - 1))
      if (ev.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [])

  useJeu((e) => e.tirage?.carte)
  const pas = SCRIPT[index]
  const texte = typeof pas.texte === 'function' ? pas.texte() : pas.texte
  return (
    <aside className="demo" aria-live="polite">
      <div className="demo-tete">
        <span>Démonstration</span>
        <span>
          {index + 1} / {SCRIPT.length}
        </span>
      </div>
      <p className="demo-chapitre">{pas.chapitre}</p>
      <p className="demo-texte">{texte}</p>
      <div className="demo-barre">
        <span style={{ width: `${((index + 1) / SCRIPT.length) * 100}%` }} />
      </div>
      <div className="demo-boutons">
        <button onClick={() => aller(-1)} disabled={index === 0}>
          ← Précédent
        </button>
        {!fin && (
          <button className="demo-suivant" onClick={() => aller(1)}>
            Suivant →
          </button>
        )}
        <button className="demo-quitter" onClick={quitter}>
          {fin ? 'Fermer' : 'Quitter'}
        </button>
      </div>
    </aside>
  )
}

export default function Demo() {
  const active = useDemo((e) => e.active)
  return active ? <Deroule /> : null
}
