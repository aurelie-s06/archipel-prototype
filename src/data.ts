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
export const BRUME_MAX = 12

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

export interface Evenement {
  titre: string
  texte: string
  effet?: { minutes?: number; brume?: number; bouclier?: boolean }
}

export const BONUS: Evenement[] = [
  { titre: 'Sablier béni', texte: 'Ajouter 2 minutes au chronomètre.', effet: { minutes: 2 } },
  { titre: 'Cristal de lumière', texte: "Retirer immédiatement 2 jetons brume d'un lieu au choix.", effet: { brume: -2 } },
  { titre: 'Boussole enchantée', texte: "Révéler un indice supplémentaire sur l'emplacement d'un fragment." },
  { titre: 'Bouclier protecteur', texte: "Aucun jeton brume ne peut tomber sur une île choisie pendant un tour de l'Ombre.", effet: { bouclier: true } },
  { titre: 'Savoir oublié', texte: 'Consulter une carte vérité supplémentaire ou écarter une fausse réponse.' },
  { titre: 'Le pont des anciens', texte: 'Un pont effondré est réparé pour toute la partie.' },
]

export const MALUS: Evenement[] = [
  { titre: 'Temps corrompu', texte: 'Retirer 2 minutes au chronomètre.', effet: { minutes: -2 } },
  { titre: 'Brume envahissante', texte: 'Ajouter immédiatement 2 jetons brume sur le plateau.', effet: { brume: 2 } },
  { titre: 'Pont effondré', texte: 'Un pont est bloqué pendant un tour (Ignis peut le réparer).' },
  { titre: 'Faux présage', texte: 'Le prochain joueur qui choisit une carte vérité reçoit un indice trompeur.' },
  { titre: 'La tempête des âmes', texte: "Chaque joueur recule d'un lieu sur son île." },
  { titre: "L'illusion de l'Ombre", texte: 'La prochaine exploration du joueur ne révèle aucun indice.' },
]

export function brumesPourDe(face: number) {
  if (face <= 3) return 1
  if (face <= 5) return 2
  return 3
}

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
