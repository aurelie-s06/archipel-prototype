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
