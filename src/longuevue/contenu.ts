import type { HerosId, Lieu } from '../data'

export interface Enigme {
  titre: string
  consigne: string
}

export type Icone = 'minerai' | 'enclume' | 'fiole' | 'fleur' | 'poussiere' | 'lune' | 'flamme' | 'opale' | 'engrenage' | 'cle' | 'etoile' | 'plume' | 'couronne' | 'epee' | 'champignon' | 'coquillage'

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
    ignis: { titre: 'La chaudière des Forges', consigne: "Prends 3 cartes au marché et pose-les sur tes emplacements I, II, III. Lis leurs lettres dans l'ordre : c'est ton mot." },
    vespera: { titre: 'Le chaudron', consigne: "Prends 3 cartes au marché et pose-les sur tes emplacements I, II, III. Lis leurs lettres dans l'ordre : c'est ton mot." },
    aria: { titre: "La balance d'opale", consigne: "Prends 3 cartes au marché et pose-les sur tes emplacements I, II, III. Lis leurs lettres dans l'ordre : c'est ton mot." },
    sombrelune: { titre: 'Le télescope endormi', consigne: "Prends 3 cartes au marché et pose-les sur tes emplacements I, II, III. Lis leurs lettres dans l'ordre : c'est ton mot." },
  },
  2: {
    ignis: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Trouve la carte vérité qui la guérit.' },
    vespera: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Trouve la carte vérité qui la guérit.' },
    aria: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Trouve la carte vérité qui la guérit.' },
    sombrelune: { titre: 'La cicatrice du passé', consigne: 'Une phrase corrompue est apparue. Trouve la carte vérité qui la guérit.' },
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
      { pour: 'vespera', lieu: '1', texte: "Sur l'établi, un minerai marqué I.", objet: { type: 'gravure', icone: 'minerai', marque: 'I' } },
      { pour: 'aria', lieu: '2', texte: 'Une enclume gravée dans le métal, avec le chiffre I.', objet: { type: 'gravure', icone: 'enclume', marque: 'I' } },
      { pour: 'sombrelune', lieu: '3', texte: 'Une étoile gravée sur la cheminée, avec le chiffre I.', objet: { type: 'gravure', icone: 'etoile', marque: 'I' } },
    ],
    vespera: [
      { pour: 'ignis', lieu: '1', texte: 'Une flamme gravée dans la roche, avec le chiffre I.', objet: { type: 'gravure', icone: 'flamme', marque: 'I' } },
      { pour: 'aria', lieu: '2', texte: 'Une fiole gravée dans la roche, avec le chiffre II.', objet: { type: 'gravure', icone: 'fiole', marque: 'II' } },
      { pour: 'sombrelune', lieu: '2', texte: 'Une plume posée dans la fissure, marquée II.', objet: { type: 'gravure', icone: 'plume', marque: 'II' } },
    ],
    aria: [
      { pour: 'ignis', lieu: '2', texte: "Un engrenage scellé dans le mur de la Tour, marqué II.", objet: { type: 'gravure', icone: 'engrenage', marque: 'II' } },
      { pour: 'vespera', lieu: '1', texte: 'Au milieu des massifs, une fleur marquée II.', objet: { type: 'gravure', icone: 'fleur', marque: 'II' } },
      { pour: 'sombrelune', lieu: '3', texte: 'Une couronne sculptée sur les remparts, marquée III.', objet: { type: 'gravure', icone: 'couronne', marque: 'III' } },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '1', texte: 'Au fond du bassin, une clé marquée III.', objet: { type: 'gravure', icone: 'cle', marque: 'III' } },
      { pour: 'vespera', lieu: '2', texte: "Sous la Coupole, de la poussière d'étoile marquée III.", objet: { type: 'gravure', icone: 'poussiere', marque: 'III' } },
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
