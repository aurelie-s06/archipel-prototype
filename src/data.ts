export type HerosId = 'ignis' | 'vespera' | 'aria' | 'sombrelune'

export interface Heros {
  id: HerosId
  nom: string
  titre: string
  ile: string
  couleur: string
  pouvoir: string
}

export const DUREE_PAR_DEFAUT = 40
export const JETONS_BRUME = 16

export const BRUME_DEPART: Record<string, number> = {
  'ignis-2': 1,
  'aria-2': 1,
  'vespera-3': 1,
  'sombrelune-3': 1,
  'ignis-pont': 1,
  'vespera-pont': 1,
  'aria-pont': 1,
  'sombrelune-pont': 1,
  quai: 2,
}

export type CiblePouvoir = 'pont' | 'ile' | 'quai' | 'allie'

export interface Pouvoir {
  nom: string
  texte: string
  cible: CiblePouvoir
  retrait: number
}

export const POUVOIRS: Record<HerosId, Pouvoir> = {
  ignis: { nom: 'Réparer', texte: 'Retire 1 jeton Brume sur un pont.', cible: 'pont', retrait: 1 },
  vespera: { nom: 'Dissoudre', texte: "Retire 2 jetons Brume sur n'importe quelle île.", cible: 'ile', retrait: 2 },
  aria: { nom: 'Protéger', texte: 'Retire 1 jeton Brume sur le Quai du Phare.', cible: 'quai', retrait: 1 },
  sombrelune: { nom: 'Voir à travers la Brume', texte: 'Un allié peut observer à travers la brume les lieux de son île.', cible: 'allie', retrait: 0 },
}

export const HEROS: Heros[] = [
  { id: 'ignis', nom: 'Ignis', titre: 'le Sapeur Bricoleur', ile: 'Les Forges', couleur: '#e8b923', pouvoir: 'Système D : force les accès bloqués' },
  { id: 'vespera', nom: 'Vespera', titre: 'la Diablesse Alchimiste', ile: 'Les Failles', couleur: '#d6453d', pouvoir: 'Infusion corrosive : dissout les verrous' },
  { id: 'aria', nom: 'Aria', titre: "la Sentinelle d'Opale", ile: 'La Citadelle', couleur: '#3fa66a', pouvoir: 'Rigueur tactique : repère les failles des énigmes' },
  { id: 'sombrelune', nom: 'Sombrelune', titre: 'le Mage Masqué', ile: "L'Observatoire", couleur: '#3d7fd6', pouvoir: 'Vision astrale : lit les traces invisibles' },
]

export const ETAPES = [
  { numero: 1, titre: 'Réveiller son poste' },
  { numero: 2, titre: 'La cicatrice du passé' },
  { numero: 3, titre: 'Le pont asymétrique' },
  { numero: 4, titre: "L'offrande à la lanterne" },
]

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

export const CICATRICES: Record<HerosId, { phrase: string; vraie: Lettre; mot: string }> = {
  ignis: { phrase: "Celui qui ne peut lever l'épée est condamné à la faiblesse et à la honte.", vraie: 'B', mot: 'COURAGE' },
  vespera: { phrase: "Des mains des bannis ne coule qu'un poison qui ronge ceux qui l'approchent.", vraie: 'A', mot: 'REMÈDE' },
  aria: { phrase: "La grandeur des tours d'opale se bâtit sur l'égoïsme et le silence des puissants.", vraie: 'C', mot: 'PARTAGE' },
  sombrelune: { phrase: "Ce que les yeux ne peuvent supporter doit être enfermé à jamais dans l'oubli.", vraie: 'B', mot: 'MÉMOIRE' },
}

const TEXTES_CARTES: Record<HerosId, Record<Lettre, string>> = {
  ignis: {
    A: 'Seul le fer forgé dans le feu et la colère rend un guerrier invulnérable.',
    B: "Le vrai courage n'est pas dans la force du bras, mais dans l'ingéniosité de celui qui bâtit pour les autres.",
    C: "Quand la lame se brise, il ne reste plus qu'à fuir dans l'ombre.",
  },
  vespera: {
    A: "Toute substance dangereuse devient un remède dès lors qu'elle est dosée avec soin et partagée.",
    B: "La connaissance des abysses n'appartient qu'à ceux qui osent sacrifier le reste du monde.",
    C: 'Mieux vaut enfermer ses secrets sous terre que de risquer une nouvelle erreur.',
  },
  aria: {
    A: "L'ordre de la Citadelle exige que chacun reste à sa place et protège les siens avant tout.",
    B: 'Une loi gravée dans le marbre ne doit jamais plier, même face à la détresse.',
    C: 'La vraie justice ne protège pas les privilèges : elle ouvre les coffres et choisit le partage.',
  },
  sombrelune: {
    A: "Derrière le masque, le silence protège l'esprit de la folie du monde.",
    B: 'Nulle lumière ne peut renaître sans affronter la mémoire de ce que nous avons été ensemble.',
    C: 'Les astres tracent un destin figé que nul mortel ne devrait chercher à voir.',
  },
}

export const CARTES: CarteVerite[] = HEROS.flatMap((h) =>
  (['A', 'B', 'C'] as Lettre[]).map((lettre) => ({
    id: `${h.id}-${lettre}`,
    heros: h.id,
    lettre,
    texte: TEXTES_CARTES[h.id][lettre],
    vraie: CICATRICES[h.id].vraie === lettre,
  }))
)

export function destinataireCarte(carte: CarteVerite): HerosId {
  const i = HEROS.findIndex((h) => h.id === carte.heros)
  const decalage = { A: 1, B: 2, C: 3 }[carte.lettre]
  return HEROS[(i + decalage) % HEROS.length].id
}

export type Symbole = 'engrenage' | 'goutte' | 'opale' | 'lune'

export interface Fragment {
  id: Symbole
  nom: string
  ile: HerosId
  encoche: string
  couleur: string
}

export const FRAGMENTS: Fragment[] = [
  { id: 'engrenage', nom: 'Engrenage', ile: 'ignis', encoche: 'nord', couleur: '#e8b923' },
  { id: 'goutte', nom: 'Goutte', ile: 'vespera', encoche: 'est', couleur: '#d6453d' },
  { id: 'opale', nom: 'Opale', ile: 'aria', encoche: 'sud', couleur: '#3fa66a' },
  { id: 'lune', nom: 'Lune', ile: 'sombrelune', encoche: 'ouest', couleur: '#3d7fd6' },
]

export function deNom(nom: string) {
  return /^[AEIOUYÉÈ]/i.test(nom) ? `d'${nom}` : `de ${nom}`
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
  icone: IconeIngredient
  nom: string
  lettre: string
}

export const INGREDIENTS: Ingredient[] = [
  { id: 'ing-minerai', icone: 'minerai', nom: 'Minerai', lettre: 'S' },
  { id: 'ing-fleur', icone: 'fleur', nom: 'Fleur', lettre: 'E' },
  { id: 'ing-poussiere', icone: 'poussiere', nom: "Poussière d'étoile", lettre: 'L' },
  { id: 'ing-enclume', icone: 'enclume', nom: 'Enclume', lettre: 'R' },
  { id: 'ing-fiole', icone: 'fiole', nom: 'Fiole', lettre: 'O' },
  { id: 'ing-lune', icone: 'lune', nom: 'Lune', lettre: 'I' },
  { id: 'ing-flamme', icone: 'flamme', nom: 'Flamme', lettre: 'M' },
  { id: 'ing-engrenage', icone: 'engrenage', nom: 'Engrenage', lettre: 'U' },
  { id: 'ing-cle', icone: 'cle', nom: 'Clé', lettre: 'R' },
  { id: 'ing-etoile', icone: 'etoile', nom: 'Étoile', lettre: 'V' },
  { id: 'ing-plume', icone: 'plume', nom: 'Plume', lettre: 'U' },
  { id: 'ing-couronne', icone: 'couronne', nom: 'Couronne', lettre: 'E' },
  { id: 'ing-epee', icone: 'epee', nom: 'Épée', lettre: 'A' },
  { id: 'ing-champignon', icone: 'champignon', nom: 'Champignon', lettre: 'T' },
  { id: 'ing-coquillage', icone: 'coquillage', nom: 'Coquillage', lettre: 'N' },
]

export const RITUELS: Record<HerosId, { mot: string; cartes: [string, string, string] }> = {
  ignis: { mot: 'MUR', cartes: ['ing-flamme', 'ing-engrenage', 'ing-cle'] },
  vespera: { mot: 'SEL', cartes: ['ing-minerai', 'ing-fleur', 'ing-poussiere'] },
  aria: { mot: 'ROI', cartes: ['ing-enclume', 'ing-fiole', 'ing-lune'] },
  sombrelune: { mot: 'VUE', cartes: ['ing-etoile', 'ing-plume', 'ing-couronne'] },
}
