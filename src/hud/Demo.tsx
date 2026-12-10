import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { CICATRICES, HEROS, type HerosId, type Lieu } from '../data'
import { INDICES } from '../longuevue/contenu'
import { CODE_FINAL, useJeu } from '../store'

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
    jeu.activerMaree(false)
    set({ active: true })
  },
  quitter: () => {
    useJeu.getState().ouvrirLongueVue(null)
    useJeu.getState().terminerPouvoir()
    useJeu.getState().activerMaree(true)
    set({ active: false })
  },
}))

const jeu = () => useJeu.getState()
const nom = (id: HerosId) => HEROS.find((h) => h.id === id)!.nom
const ORDRE: HerosId[] = ['ignis', 'vespera', 'aria', 'sombrelune']

function enigme(heros: HerosId, etape: number, texte: string, chapitre: string): Pas[] {
  return [
    { chapitre, texte, action: () => voir(heros, 'enigme'), duree: 4200 },
    { chapitre, texte: `${nom(heros)} trouve la solution grâce aux indices de ses alliés.`, action: () => jeu().resoudre(heros, etape), duree: 2600 },
  ]
}

function pouvoir(heros: HerosId, cibles: string[], chapitre: string, texte: string): Pas[] {
  return [
    { chapitre, texte, action: () => jeu().utiliserPouvoir(heros), duree: 3200 },
    ...cibles.map((c) => ({ chapitre, texte: `Un jeton Brume est retiré du plateau et remis dans la réserve.`, action: () => jeu().retirerAvecPouvoir(c), duree: 2000 })),
    { chapitre, texte: `La carte pouvoir de ${nom(heros)} est retournée face cachée sur la table. Elle se redressera quand ${nom(heros)} résoudra une énigme.`, action: () => jeu().terminerPouvoir(), duree: 3200 },
  ]
}

function aller(heros: HerosId, lieu: Lieu | 'quai') {
  jeu().deplacerFigurine(heros, lieu === 'quai' ? `quai-${heros}` : `${heros}-${lieu}`)
}

function onglet(o: 'viseur' | 'enigme') {
  window.dispatchEvent(new CustomEvent('archipel-onglet', { detail: o }))
}

function viser(index: number) {
  onglet('viseur')
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('archipel-viser', { detail: index })), 80)
}

function voir(heros: HerosId, o: 'viseur' | 'enigme' = 'viseur') {
  jeu().ouvrirLongueVue(heros)
  onglet(o)
}

function toutNoter(etape: number) {
  for (const h of ORDRE) INDICES[etape][h].forEach((_, i) => jeu().noter(h, etape, i))
}

const E1 = 'Étape I · Réveiller son poste'
const E2 = 'Étape II · La cicatrice du passé'
const E3 = 'Étape III · Le pont asymétrique'
const E4 = "Étape IV · L'offrande à la lanterne"

const SCRIPT: Pas[] = [
  {
    chapitre: 'Mise en place',
    texte: "Bienvenue dans une partie de démonstration. Quatre joueurs, un par île, autour d'un plateau physique et d'un phare imprimé en 3D. Chacun a son téléphone : sa « longue-vue ».",
    duree: 6500,
  },
  {
    chapitre: 'Mise en place',
    texte: 'La partie est lancée : le chronomètre tourne, les cartes vérité sont distribuées et la Brume couvre déjà plusieurs lieux. Devant chaque joueur, sa carte pouvoir, face visible. Tout le monde joue en même temps, sans jamais montrer son écran.',
    duree: 6500,
  },
  {
    chapitre: E1,
    texte: "Voici le téléphone d'Ignis. Onglet Viseur : ce qu'il voit depuis le lieu où se trouve sa figurine, ici la Fonderie. Onglet Énigme : ses trois vannes à régler.",
    action: () => voir('ignis'),
    duree: 7000,
  },
  {
    chapitre: E1,
    texte: "En faisant pivoter sa longue-vue, Ignis repère un minerai marqué ①. Ce n'est pas pour lui : c'est l'indice qui manque à Vespera. Il le lui dit à voix haute.",
    action: () => viser(0),
    duree: 7000,
  },
  {
    chapitre: E1,
    texte: "En bas, ses quatre lieux. Un point doré signale qu'il reste quelque chose à voir. L'Atelier, lui, est hachuré : il est dans la brume, impossible d'y entrer.",
    duree: 6500,
  },
  {
    chapitre: E1,
    texte: "Ignis tente quand même d'y aller…",
    action: () => {
      jeu().ouvrirLongueVue(null)
      aller('ignis', '2')
    },
    duree: 3500,
  },
  ...pouvoir('vespera', ['ignis-2', 'aria-2'], E1, "Vespera utilise son pouvoir « Dissoudre » : elle retire 2 jetons Brume, sur l'Atelier d'Ignis et sur la Tour d'Aria."),
  {
    chapitre: E1,
    texte: "Le chemin est libre : Ignis déplace sa figurine jusqu'à l'Atelier.",
    action: () => {
      aller('ignis', '2')
      voir('ignis')
    },
    duree: 4000,
  },
  { chapitre: E1, texte: 'Il y découvre une enclume gravée du chiffre I : un indice pour Aria et sa balance.', action: () => viser(1), duree: 6000 },
  {
    chapitre: E1,
    texte: "Même chose chez Vespera, à la Grotte : son thermomètre indique 3 sur la graduation rouge. C'est la réponse de la vanne rouge d'Ignis.",
    action: () => voir('vespera'),
    duree: 4500,
  },
  { chapitre: E1, texte: "Même chose chez Vespera, à la Grotte : son thermomètre indique 3 sur la graduation rouge. C'est la réponse de la vanne rouge d'Ignis.", action: () => viser(0), duree: 5500 },
  {
    chapitre: E1,
    texte: "Les quatre joueurs explorent, se déplacent et échangent leurs trouvailles à voix haute. Chacun remplit son énigme avec ce que les autres lui décrivent.",
    action: () => {
      jeu().ouvrirLongueVue(null)
      aller('vespera', '2')
      aller('aria', '2')
      aller('sombrelune', '2')
    },
    duree: 6000,
  },
  ...enigme('ignis', 1, "Ignis règle ses vannes : rouge 3 (Vespera), bleue 5 (Aria), verte 4 (Sombrelune).", E1),
  ...enigme('vespera', 1, 'Vespera verse ses ingrédients dans l\'ordre ①, ②, ③.', E1),
  ...pouvoir('vespera', ['sombrelune-3', 'vespera-3'], E1, "En réussissant, Vespera a rechargé son pouvoir. Elle dissout la brume du Télescope de Sombrelune, où se cache le dernier indice d'Aria."),
  {
    chapitre: E1,
    texte: 'Sombrelune se rend au Télescope et y voit un croissant de lune gravé du chiffre III.',
    action: () => {
      aller('sombrelune', '3')
      voir('sombrelune')
    },
    duree: 4000,
  },
  { chapitre: E1, texte: 'Sombrelune se rend au Télescope et y voit un croissant de lune gravé du chiffre III.', action: () => viser(2), duree: 5000 },
  ...enigme('aria', 1, "Aria a tout : l'enclume (I), la fiole (II), la lune (III). Elle compose son code sur la balance.", E1),
  ...enigme('sombrelune', 1, 'Sombrelune capte ses trois astres grâce aux fenêtres de ses alliés.', E1),
  {
    chapitre: E1,
    texte: "Les quatre héros ont réussi : l'étape II s'ouvre pour toute l'équipe. Le phare brille un peu plus à chaque énigme résolue.",
    action: () => {
      toutNoter(1)
      jeu().ouvrirLongueVue(null)
    },
    duree: 5500,
  },

  {
    chapitre: E2,
    texte: "Chaque héros voit une phrase corrompue. Ses trois alliés ont chacun une carte de sa couleur : une seule est vraie. Ils la lui lisent à voix haute.",
    action: () => voir('ignis', 'enigme'),
    duree: 6500,
  },
  {
    chapitre: E2,
    texte: "Ignis se trompe d'abord de carte : le phare vacille et la Brume gagne 1 jeton sur le Quai du Phare.",
    action: () => jeu().erreurCarte(),
    duree: 5000,
  },
  ...ORDRE.map(
    (h, i): Pas => ({
      chapitre: E2,
      texte: `${nom(h)} trouve la vraie carte (${CICATRICES[h].vraie}) et la retourne sur la table. Mot de lumière obtenu : ${CICATRICES[h].mot}.`,
      action: () => {
        if (i > 0) voir(h, 'enigme')
        jeu().retournerCarte(`${h}-${CICATRICES[h].vraie}`)
        jeu().resoudre(h, 2)
      },
      duree: 3800,
    }),
  ),
  ...pouvoir('aria', ['quai'], E2, 'Aria utilise « Protéger » pour nettoyer le Quai du Phare, là où la fausse carte a fait tomber la Brume.'),

  {
    chapitre: E3,
    texte: "De nouveaux indices apparaissent sur les îles. Celui que Vespera doit dire à Sombrelune se trouve sur sa Passerelle… encore dans la brume.",
    action: () => jeu().ouvrirLongueVue(null),
    duree: 6000,
  },
  {
    chapitre: E3,
    texte: 'Sombrelune utilise « Voir à travers la Brume » et prête sa vision à Vespera.',
    action: () => jeu().utiliserPouvoir('sombrelune'),
    duree: 3800,
  },
  { chapitre: E3, texte: 'Sombrelune choisit Vespera.', action: () => jeu().accorderVision('vespera'), duree: 2500 },
  {
    chapitre: E3,
    texte: "Sans bouger, Vespera touche la Passerelle dans sa liste de lieux : elle la voit à travers la brume…",
    action: () => {
      voir('vespera')
      window.setTimeout(() => window.dispatchEvent(new CustomEvent('archipel-regarder', { detail: 'pont' })), 300)
    },
    duree: 4500,
  },
  { chapitre: E3, texte: "…et lit le parchemin : « Après les Forges vinrent les Failles, puis la Citadelle. » Elle le dicte à Sombrelune.", action: () => viser(2), duree: 6500 },
  {
    chapitre: E3,
    texte: "Toutes les 3 minutes, la marée de l'Ombre frappe. Aria tire une carte de l'Ombre : la brume monte sur l'Atelier… là où se trouve Ignis.",
    action: () => {
      jeu().ouvrirLongueVue(null)
      jeu().tirerMaree('ignis-2', 'aria')
    },
    duree: 7000,
  },
  {
    chapitre: E3,
    texte: "Aria prend un jeton dans la réserve et le pose elle-même sur la case entourée de violet. Si personne ne le pose dans les 20 secondes, l'Ombre en ajoute un sur le Quai.",
    action: () => jeu().poserMaree(),
    duree: 6500,
  },
  {
    chapitre: E3,
    texte: 'Ignis est pris dans la brume : sa longue-vue est voilée et sa figurine ne peut plus bouger.',
    action: () => voir('ignis'),
    duree: 5500,
  },
  ...pouvoir('vespera', ['ignis-2'], E3, "Vespera joue sa carte pouvoir « Dissoudre » pour libérer Ignis."),
  {
    chapitre: E3,
    texte: 'Les autres indices circulent de la même façon. Chacun résout son énigme.',
    action: () => {
      toutNoter(3)
      jeu().ouvrirLongueVue(null)
    },
    duree: 4000,
  },
  ...enigme('ignis', 3, 'Ignis place ses trois engrenages sur les bons axes.', E3),
  ...enigme('vespera', 3, 'Vespera touche les cristaux : vert, bleu, rouge, jaune.', E3),
  ...enigme('aria', 3, 'Aria traverse la grille sans marcher sur une dalle fragile.', E3),
  ...enigme('sombrelune', 3, "Sombrelune relie les étoiles dans l'ordre de l'histoire de l'Archipel.", E3),

  {
    chapitre: E4,
    texte: "Le Quai du Phare s'ouvre. Pour y aller, il faut traverser son pont… et les quatre ponts sont dans la brume.",
    action: () => jeu().ouvrirLongueVue(null),
    duree: 5500,
  },
  ...pouvoir('ignis', ['ignis-pont'], E4, "Ignis utilise « Réparer » sur son propre pont."),
  ...pouvoir('vespera', ['vespera-pont', 'aria-pont'], E4, 'Vespera dissout la brume des ponts des Failles et de la Citadelle.'),
  ...pouvoir('aria', ['quai'], E4, 'Aria commence à dégager le Quai : elle retire un jeton Brume.'),
  {
    chapitre: E4,
    texte: "Ignis, Vespera et Aria traversent et prennent chacun leur fragment de lentille. Le pont de Sombrelune est encore bloqué.",
    action: () => {
      aller('ignis', 'quai')
      aller('vespera', 'quai')
      aller('aria', 'quai')
    },
    duree: 5500,
  },
  ...enigme('ignis', 4, 'En attendant, chacun fait son offrande. Ignis verrouille ses trois anneaux.', E4),
  ...enigme('vespera', 4, 'Vespera garde son téléphone incliné dans la bonne zone pendant dix secondes.', E4),
  ...enigme('aria', 4, 'Aria oriente ses trois miroirs vers la lanterne.', E4),
  ...enigme('sombrelune', 4, 'Sombrelune retire son masque grâce aux mots de lumière dictés par ses alliés : COURAGE, REMÈDE, PARTAGE.', E4),
  ...pouvoir('ignis', ['sombrelune-pont'], E4, "Ignis a rechargé son pouvoir : il répare le pont de l'Observatoire."),
  ...pouvoir('aria', ['quai'], E4, 'Aria retire le dernier jeton Brume du Quai.'),
  {
    chapitre: E4,
    texte: 'Sombrelune rejoint ses alliés : les quatre héros sont réunis sur le Quai.',
    action: () => aller('sombrelune', 'quai'),
    duree: 4000,
  },
  { chapitre: 'Le Grand Phare', texte: "Chacun encastre son fragment au pied du phare.", action: () => jeu().encastrerFragment('engrenage', 'nord'), duree: 1500 },
  { chapitre: 'Le Grand Phare', texte: 'Chacun encastre son fragment au pied du phare.', action: () => jeu().encastrerFragment('goutte', 'est'), duree: 1500 },
  { chapitre: 'Le Grand Phare', texte: 'Chacun encastre son fragment au pied du phare.', action: () => jeu().encastrerFragment('opale', 'sud'), duree: 1500 },
  { chapitre: 'Le Grand Phare', texte: 'Chacun encastre son fragment au pied du phare.', action: () => jeu().encastrerFragment('lune', 'ouest'), duree: 3000 },
  {
    chapitre: 'Le Grand Phare',
    texte: "L'équipe lit les gravures des fragments et saisit le code final : engrenage au Nord, goutte à l'Est, opale au Sud, lune à l'Ouest…",
    duree: 5000,
  },
  {
    chapitre: 'Le Grand Phare',
    texte: "Le Grand Phare s'allume : victoire ! Si le chronomètre était tombé à zéro avant, la partie aurait été perdue et le phare se serait éteint.",
    action: () => {
      jeu().saisirCode([...CODE_FINAL])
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
