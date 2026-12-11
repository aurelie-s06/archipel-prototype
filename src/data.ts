export type HerosId = 'ignis' | 'vespera' | 'aria' | 'sombrelune'

export interface Heros {
  id: HerosId
  nom: string
  titre: string
  ile: string
  couleur: string
}

export const DUREE_PAR_DEFAUT = 40
export const JETONS_BRUME = 16

export const HEROS: Heros[] = [
  { id: 'ignis', nom: 'Ignis', titre: 'le Sapeur Bricoleur', ile: 'Les Forges', couleur: '#e8b923' },
  { id: 'vespera', nom: 'Vespera', titre: 'la Diablesse Alchimiste', ile: 'Les Failles', couleur: '#d6453d' },
  { id: 'aria', nom: 'Aria', titre: "la Sentinelle d'Opale", ile: 'La Citadelle', couleur: '#3fa66a' },
  { id: 'sombrelune', nom: 'Sombrelune', titre: 'le Mage Masqué', ile: "L'Observatoire", couleur: '#3d7fd6' },
]

export const ETAPES = [
  { numero: 1, titre: 'Réveiller son poste' },
  { numero: 2, titre: "L'objet manquant" },
  { numero: 3, titre: 'Le pont asymétrique' },
]

export const MOT_SECRET = 'FEU'
export const LETTRES_ETAPES = ['F', 'E', 'U']

export type Lettre = 'A' | 'B' | 'C'

export interface CarteVerite {
  id: string
  heros: HerosId
  lettre: Lettre
  texte: string
  vraie: boolean
}

export const COULEURS_CARTES: Record<HerosId, string> = {
  ignis: 'Jaune',
  vespera: 'Rouge',
  aria: 'Vert',
  sombrelune: 'Bleu',
}

export type ObjetManquant = 'marteau' | 'chaudron' | 'bouclier' | 'masque'

export const OBJETS_MANQUANTS: Record<HerosId, { objet: ObjetManquant; nom: string; vraie: Lettre }> = {
  ignis: { objet: 'marteau', nom: 'le marteau', vraie: 'B' },
  vespera: { objet: 'chaudron', nom: 'le chaudron', vraie: 'A' },
  aria: { objet: 'bouclier', nom: 'le bouclier', vraie: 'C' },
  sombrelune: { objet: 'masque', nom: 'le masque', vraie: 'B' },
}

const POEMES: Record<HerosId, Record<Lettre, string>> = {
  ignis: {
    A: "Dans la forge rougeoyante,\nil rêvait d'une épée\npour trancher la brume lente\net ne plus jamais trembler.",
    B: "Coup après coup, sans colère,\nson marteau chante sur l'enclume :\nIgnis bâtit des passerelles\npour ceux que la brume consume.",
    C: 'Une lanterne à la main,\nil fuyait le long des quais,\ncherchant au loin un chemin\nque la nuit lui refusait.',
  },
  vespera: {
    A: 'Au fond des Failles, en secret,\nson chaudron frémit et fume :\nelle y change en remède\nle venin et l\'amertume.',
    B: 'Penchée sur un vieux grimoire,\nelle comptait les étoiles mortes,\ngardant pour elle son savoir\nderrière mille et une portes.',
    C: 'Une clé pendue au cou,\nelle enfermait sous la terre\nses secrets les plus fous\net ses colères les plus amères.',
  },
  aria: {
    A: "Sous sa couronne d'opale,\nelle veillait sur les remparts,\net la loi froide et royale\ntenait chacun à l'écart.",
    B: 'Sa lance pointée vers la plaine,\nelle gardait les portes closes :\nnul étranger, nulle peine\nne passait entre ses roses.',
    C: "Elle lève son bouclier\nnon pour garder ses trésors,\nmais pour couvrir le plus faible\nquand l'Ombre frappe au-dehors.",
  },
  sombrelune: {
    A: "L'œil collé au télescope,\nil lisait dans les étoiles\nun destin que rien ne change\nsous la nuit et ses voiles.",
    B: "Derrière son masque d'argent\ndort la mémoire des anciens :\nil la porte, patiemment,\npour qu'on n'oublie jamais rien.",
    C: 'Il retournait son sablier\npour arrêter les années,\npréférant tout oublier\nplutôt que de regarder.',
  },
}

export const CARTES: CarteVerite[] = HEROS.flatMap((h) =>
  (['A', 'B', 'C'] as Lettre[]).map((lettre) => ({
    id: `${h.id}-${lettre}`,
    heros: h.id,
    lettre,
    texte: POEMES[h.id][lettre],
    vraie: OBJETS_MANQUANTS[h.id].vraie === lettre,
  }))
)

export function destinataireCarte(carte: CarteVerite): HerosId {
  const i = HEROS.findIndex((h) => h.id === carte.heros)
  const decalage = { A: 1, B: 2, C: 3 }[carte.lettre]
  return HEROS[(i + decalage) % HEROS.length].id
}

export type Lieu = '1' | '2' | '3' | 'pont'

export const LIEUX: Record<HerosId, Record<Lieu, string>> = {
  ignis: { '1': 'La Fonderie', '2': "L'Atelier", '3': 'La Cheminée', pont: 'Le Débarcadère' },
  vespera: { '1': 'La Grotte', '2': 'Le Gouffre', '3': 'Le Laboratoire', pont: 'La Passerelle' },
  aria: { '1': 'Le Jardin', '2': 'La Tour', '3': 'Les Remparts', pont: 'La Grande Porte' },
  sombrelune: { '1': 'Le Bassin', '2': 'La Coupole', '3': 'Le Télescope', pont: "L'Escalier" },
}

export type IconeIngredient = 'minerai' | 'enclume' | 'fiole' | 'fleur' | 'poussiere' | 'lune' | 'flamme' | 'engrenage' | 'cle' | 'etoile' | 'plume' | 'couronne' | 'epee' | 'champignon' | 'coquillage'

export interface Ingredient {
  id: string
  heros: HerosId
  icone: IconeIngredient
  nom: string
  trait: [number, number]
}

const NOMS_INGREDIENTS: Record<IconeIngredient, string> = {
  minerai: 'Minerai',
  enclume: 'Enclume',
  fiole: 'Fiole',
  fleur: 'Fleur',
  poussiere: "Poussière d'étoile",
  lune: 'Lune',
  flamme: 'Flamme',
  engrenage: 'Engrenage',
  cle: 'Clé',
  etoile: 'Étoile',
  plume: 'Plume',
  couronne: 'Couronne',
  epee: 'Épée',
  champignon: 'Champignon',
  coquillage: 'Coquillage',
}

const PAQUETS: Record<HerosId, [IconeIngredient, [number, number]][]> = {
  ignis: [
    ['flamme', [6, 4]],
    ['engrenage', [4, 2]],
    ['cle', [2, 5]],
    ['epee', [0, 3]],
    ['minerai', [7, 8]],
  ],
  vespera: [
    ['minerai', [0, 4]],
    ['fleur', [4, 8]],
    ['poussiere', [8, 7]],
    ['champignon', [2, 5]],
    ['fiole', [3, 4]],
  ],
  aria: [
    ['enclume', [2, 1]],
    ['fiole', [1, 4]],
    ['lune', [4, 7]],
    ['coquillage', [6, 7]],
    ['couronne', [0, 4]],
  ],
  sombrelune: [
    ['etoile', [3, 1]],
    ['plume', [1, 5]],
    ['couronne', [5, 7]],
    ['lune', [4, 8]],
    ['cle', [1, 2]],
  ],
}

export const INGREDIENTS: Ingredient[] = HEROS.flatMap((h) =>
  PAQUETS[h.id].map(([icone, trait]) => ({ id: `ing-${h.id}-${icone}`, heros: h.id, icone, nom: NOMS_INGREDIENTS[icone], trait }))
)

export const RITUELS: Record<HerosId, { cartes: [string, string, string]; trace: number[] }> = {
  ignis: { cartes: ['ing-ignis-flamme', 'ing-ignis-engrenage', 'ing-ignis-cle'], trace: [6, 4, 2, 5] },
  vespera: { cartes: ['ing-vespera-minerai', 'ing-vespera-fleur', 'ing-vespera-poussiere'], trace: [0, 4, 8, 7] },
  aria: { cartes: ['ing-aria-enclume', 'ing-aria-fiole', 'ing-aria-lune'], trace: [2, 1, 4, 7] },
  sombrelune: { cartes: ['ing-sombrelune-etoile', 'ing-sombrelune-plume', 'ing-sombrelune-couronne'], trace: [3, 1, 5, 7] },
}

export type TypeCarteOmbre = 'bonus' | 'malus'

export type IdCarteOmbre = 'sablier' | 'cristal' | 'boussole' | 'bouclier' | 'savoir' | 'pont' | 'temps' | 'envahissante' | 'effondre' | 'presage' | 'tempete' | 'illusion'

export interface CarteOmbre {
  id: IdCarteOmbre
  type: TypeCarteOmbre
  nom: string
  texte: string
}

export const CARTES_OMBRE: CarteOmbre[] = [
  { id: 'sablier', type: 'bonus', nom: 'Sablier béni', texte: 'Ajoute 2 minutes au chronomètre.' },
  { id: 'cristal', type: 'bonus', nom: 'Cristal de lumière', texte: 'Retire immédiatement 2 jetons Brume des lieux de votre choix.' },
  { id: 'boussole', type: 'bonus', nom: 'Boussole enchantée', texte: "Révèle au lanceur où se cache l'un de ses indices." },
  { id: 'bouclier', type: 'bonus', nom: 'Bouclier protecteur', texte: 'Protège une île entière : la prochaine brume de l’Ombre ne peut pas y tomber.' },
  { id: 'savoir', type: 'bonus', nom: 'Savoir oublié', texte: 'Écarte une fausse carte vérité pour le lanceur.' },
  { id: 'pont', type: 'bonus', nom: 'Le pont des anciens', texte: 'Un pont est libéré de sa brume et reste accessible pendant toute la partie.' },
  { id: 'temps', type: 'malus', nom: 'Temps corrompu', texte: 'Retire 2 minutes au chronomètre.' },
  { id: 'envahissante', type: 'malus', nom: 'Brume envahissante', texte: 'Ajoute immédiatement 2 jetons Brume sur le plateau.' },
  { id: 'effondre', type: 'malus', nom: 'Pont effondré', texte: "Un pont est bloqué jusqu'au prochain lancer de dé." },
  { id: 'presage', type: 'malus', nom: 'Faux présage', texte: 'Avant de choisir sa carte vérité, le lanceur reçoit un indice trompeur.' },
  { id: 'tempete', type: 'malus', nom: 'La tempête des âmes', texte: "Chaque joueur recule d'un lieu sur son île." },
  { id: 'illusion', type: 'malus', nom: "L'illusion de l'Ombre", texte: 'La prochaine exploration du lanceur ne révèle aucun indice.' },
]
