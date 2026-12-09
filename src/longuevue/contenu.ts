import type { HerosId, Lieu } from '../data'

export interface Enigme {
  titre: string
  consigne: string
}

export type Icone = 'minerai' | 'enclume' | 'fiole' | 'fleur' | 'poussiere' | 'lune' | 'flamme' | 'opale'

export type Objet =
  | { type: 'gravure'; icone: Icone; marque: string }
  | { type: 'cadran'; valeur: number; couleur: string }
  | { type: 'etoiles'; forme: 'triangle' | 'croix' | 'arc'; direction: string }
  | { type: 'bassin'; valeur: number }
  | { type: 'parchemin' }
  | { type: 'cristaux'; couleurs: string[]; debut: number }
  | { type: 'schema'; forme: 'carre' | 'etoile' | 'rond'; couleur: string; position: string }
  | { type: 'fiole'; angle: number }
  | { type: 'miroir'; numero: number; direction: string }
  | { type: 'anneau'; icone: Icone; position: string }
  | { type: 'sablier' }

export interface Indice {
  pour: HerosId
  texte: string
  lieu: Lieu
  objet: Objet
}

export const ENIGMES: Record<number, Record<HerosId, Enigme>> = {
  1: {
    ignis: { titre: 'Les trois vannes', consigne: 'Règle chaque vanne de 1 à 6 pour relancer la chaudière des Forges. Tes alliés voient les bonnes valeurs sur leur île.' },
    vespera: { titre: 'Le chaudron', consigne: 'Pose ton téléphone à plat, puis verse les 3 bons ingrédients dans le bon ordre.' },
    aria: { titre: "La balance d'opale", consigne: 'Compose le code à 3 symboles sur les plateaux de la balance.' },
    sombrelune: { titre: 'Le faisceau astral', consigne: 'Incline ton téléphone pour diriger le faisceau dans le noir, puis capte les 3 astres décrits par tes alliés.' },
  },
  2: {
    ignis: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Tes alliés te lisent leurs cartes jaunes : scanne la vraie en saisissant sa lettre.' },
    vespera: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Tes alliés te lisent leurs cartes rouges : scanne la vraie en saisissant sa lettre.' },
    aria: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Tes alliés te lisent leurs cartes vertes : scanne la vraie en saisissant sa lettre.' },
    sombrelune: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Tes alliés te lisent leurs cartes bleues : scanne la vraie en saisissant sa lettre.' },
  },
  3: {
    ignis: { titre: 'Le mécanisme du pont', consigne: 'Place un engrenage sur chacun des 3 axes, puis actionne le levier.' },
    vespera: { titre: 'Les cristaux', consigne: 'Touche les 4 cristaux dans le bon ordre de couleurs.' },
    aria: { titre: 'Les dalles fragiles', consigne: 'Traverse la grille sans marcher sur une dalle fragile. Commence par la rangée du bas.' },
    sombrelune: { titre: 'La constellation des âges', consigne: "Relie les 6 étoiles dans l'ordre chronologique." },
  },
  4: {
    ignis: { titre: 'Les anneaux de la lanterne', consigne: 'Tourne les 3 anneaux pour aligner les bons symboles, puis verrouille.' },
    vespera: { titre: "L'infusion de lumière", consigne: 'Incline ton téléphone dans la bonne zone et tiens la position 10 secondes.' },
    aria: { titre: 'Les miroirs', consigne: 'Oriente les 3 miroirs pour guider la lumière jusqu’à la lanterne.' },
    sombrelune: { titre: 'Le masque de Sombrelune', consigne: 'Saisis les 3 mots de lumière dictés par tes alliés pour retirer ton masque.' },
  },
}

export const INDICES: Record<number, Record<HerosId, Indice[]>> = {
  1: {
    ignis: [
      { pour: 'vespera', lieu: '1', texte: "Sur l'établi, un minerai marqué ①.", objet: { type: 'gravure', icone: 'minerai', marque: '①' } },
      { pour: 'aria', lieu: '2', texte: 'Une enclume gravée dans le métal, avec le chiffre I.', objet: { type: 'gravure', icone: 'enclume', marque: 'I' } },
      { pour: 'sombrelune', lieu: '3', texte: "Par la lucarne : un triangle d'étoiles, vers le Nord-Ouest.", objet: { type: 'etoiles', forme: 'triangle', direction: 'NO' } },
    ],
    vespera: [
      { pour: 'ignis', lieu: '1', texte: 'Le thermomètre indique 3, sur la graduation rouge.', objet: { type: 'cadran', valeur: 3, couleur: '#c0392b' } },
      { pour: 'aria', lieu: '2', texte: 'Une fiole gravée dans la roche, avec le chiffre II.', objet: { type: 'gravure', icone: 'fiole', marque: 'II' } },
      { pour: 'sombrelune', lieu: '2', texte: "Par la fissure : une croix d'étoiles, à l'Est.", objet: { type: 'etoiles', forme: 'croix', direction: 'E' } },
    ],
    aria: [
      { pour: 'ignis', lieu: '2', texte: 'Le cadran de la Tour indique 5, avec une aiguille bleue.', objet: { type: 'cadran', valeur: 5, couleur: '#2f6fb3' } },
      { pour: 'vespera', lieu: '1', texte: 'Au milieu des massifs, une fleur marquée ②.', objet: { type: 'gravure', icone: 'fleur', marque: '②' } },
      { pour: 'sombrelune', lieu: '3', texte: "Par la meurtrière : un arc d'étoiles, au Sud.", objet: { type: 'etoiles', forme: 'arc', direction: 'S' } },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '1', texte: 'Le bassin aux reflets verts : 4 cercles flottent à sa surface.', objet: { type: 'bassin', valeur: 4 } },
      { pour: 'vespera', lieu: '2', texte: "Sous la Coupole, de la poussière d'étoile marquée ③.", objet: { type: 'gravure', icone: 'poussiere', marque: '③' } },
      { pour: 'aria', lieu: '3', texte: 'Un croissant de lune gravé sur le télescope, avec le chiffre III.', objet: { type: 'gravure', icone: 'lune', marque: 'III' } },
    ],
  },
  2: { ignis: [], vespera: [], aria: [], sombrelune: [] },
  3: {
    ignis: [
      { pour: 'vespera', lieu: '3', texte: 'Le premier cristal à toucher est vert.', objet: { type: 'cristaux', couleurs: ['#3fa66a'], debut: 1 } },
      { pour: 'aria', lieu: '1', texte: '« Au départ, deux dalles côté droit. »', objet: { type: 'parchemin' } },
      { pour: 'sombrelune', lieu: 'pont', texte: "« Le Premier feu brilla avant l'Ère des Forges. »", objet: { type: 'parchemin' } },
    ],
    vespera: [
      { pour: 'ignis', lieu: '3', texte: 'Schéma gravé : en haut, un engrenage carré en cuivre.', objet: { type: 'schema', forme: 'carre', couleur: '#b87333', position: 'haut' } },
      { pour: 'aria', lieu: '1', texte: '« Au milieu, deux dalles au centre. »', objet: { type: 'parchemin' } },
      { pour: 'sombrelune', lieu: 'pont', texte: '« Après les Forges vinrent les Failles, puis la Citadelle. »', objet: { type: 'parchemin' } },
    ],
    aria: [
      { pour: 'ignis', lieu: '3', texte: 'Schéma gravé : au milieu, un engrenage en étoile, en acier.', objet: { type: 'schema', forme: 'etoile', couleur: '#8d99a6', position: 'milieu' } },
      { pour: 'vespera', lieu: '2', texte: 'Ensuite le cristal bleu, puis le rouge.', objet: { type: 'cristaux', couleurs: ['#3d7fd6', '#d6453d'], debut: 2 } },
      { pour: 'sombrelune', lieu: 'pont', texte: "« L'Observatoire s'éleva juste avant l'Allumage du Phare. »", objet: { type: 'parchemin' } },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '1', texte: 'Schéma gravé : en bas, un engrenage rond en laiton.', objet: { type: 'schema', forme: 'rond', couleur: '#c9a14e', position: 'bas' } },
      { pour: 'vespera', lieu: '3', texte: 'Le cristal jaune se touche en dernier.', objet: { type: 'cristaux', couleurs: ['#e8b923'], debut: 4 } },
      { pour: 'aria', lieu: '2', texte: '« À la fin, à gauche jusqu’au bout. »', objet: { type: 'parchemin' } },
    ],
  },
  4: {
    ignis: [
      { pour: 'vespera', lieu: '1', texte: 'La fiole doit pencher de plus de 30°.', objet: { type: 'fiole', angle: 30 } },
      { pour: 'aria', lieu: 'pont', texte: 'Miroir 1 : vers le Nord-Est.', objet: { type: 'miroir', numero: 1, direction: 'NE' } },
    ],
    vespera: [
      { pour: 'ignis', lieu: '2', texte: 'Anneau extérieur : la flamme.', objet: { type: 'anneau', icone: 'flamme', position: 'extérieur' } },
      { pour: 'aria', lieu: '1', texte: 'Miroir 2 : vers le Sud.', objet: { type: 'miroir', numero: 2, direction: 'S' } },
    ],
    aria: [
      { pour: 'ignis', lieu: '1', texte: "Anneau du milieu : l'opale.", objet: { type: 'anneau', icone: 'opale', position: 'milieu' } },
      { pour: 'vespera', lieu: '3', texte: 'Jamais au-delà de 45°.', objet: { type: 'fiole', angle: 45 } },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '2', texte: 'Anneau intérieur : la lune.', objet: { type: 'anneau', icone: 'lune', position: 'intérieur' } },
      { pour: 'vespera', lieu: '1', texte: 'Tiens la position 10 secondes sans trembler.', objet: { type: 'sablier' } },
      { pour: 'aria', lieu: 'pont', texte: "Miroir 3 : vers l'Ouest.", objet: { type: 'miroir', numero: 3, direction: 'O' } },
    ],
  },
}
