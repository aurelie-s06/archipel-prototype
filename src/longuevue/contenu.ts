import type { HerosId, Lieu } from '../data'

export interface Enigme {
  titre: string
  consigne: string
}

export type Icone = 'minerai' | 'enclume' | 'fiole' | 'fleur' | 'poussiere' | 'lune' | 'flamme' | 'opale' | 'engrenage' | 'cle' | 'etoile' | 'plume' | 'couronne' | 'epee' | 'champignon' | 'coquillage' | 'phare'

// L'emblème d'un gardien, gravé en petit dans un coin : marteau, chaudron, bouclier, masque.
// Une imitation de l'Ombre lui ressemble, avec un détail qui cloche.
export interface Marque {
  heros: HerosId
  imitation?: boolean
}

export type Objet =
  | { type: 'gravure'; icone: Icone; marque: Marque; bougies: number }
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
  | { type: 'dalles'; cases: [number, number][]; bout?: 'depart' | 'arrivee' }
  | { type: 'frise'; icones: Icone[] }

export interface Indice {
  // Le gardien à qui l'indice sert, ou null pour un leurre. Jamais affiché : c'est aux joueurs de le deviner.
  pour: HerosId | null
  // Ce qu'un allié dit en décrivant la scène, dans la démonstration.
  texte: string
  lieu: Lieu
  objet: Objet
}

export const ENIGMES: Record<number, Record<HerosId, Enigme>> = {
  1: {
    ignis: { titre: "La chaudière des Forges", consigne: "Ta marque est en haut de ta longue-vue. Chez tes alliés, trois ingrédients la portent, au milieu d'imitations laissées par l'Ombre : demande-leur de décrire ce qu'ils voient. Les bougies allumées donnent l'ordre. Prends tes cartes au marché, pose-les sur I, II, III, puis redessine le symbole formé par leurs traits. Une seule chance." },
    vespera: { titre: "Le chaudron", consigne: "Ta marque est en haut de ta longue-vue. Chez tes alliés, trois ingrédients la portent, au milieu d'imitations laissées par l'Ombre : demande-leur de décrire ce qu'ils voient. Les bougies allumées donnent l'ordre. Prends tes cartes au marché, pose-les sur I, II, III, puis redessine le symbole formé par leurs traits. Une seule chance." },
    aria: { titre: "La balance d'opale", consigne: "Ta marque est en haut de ta longue-vue. Chez tes alliés, trois ingrédients la portent, au milieu d'imitations laissées par l'Ombre : demande-leur de décrire ce qu'ils voient. Les bougies allumées donnent l'ordre. Prends tes cartes au marché, pose-les sur I, II, III, puis redessine le symbole formé par leurs traits. Une seule chance." },
    sombrelune: { titre: "Le télescope endormi", consigne: "Ta marque est en haut de ta longue-vue. Chez tes alliés, trois ingrédients la portent, au milieu d'imitations laissées par l'Ombre : demande-leur de décrire ce qu'ils voient. Les bougies allumées donnent l'ordre. Prends tes cartes au marché, pose-les sur I, II, III, puis redessine le symbole formé par leurs traits. Une seule chance." },
  },
  2: {
    ignis: { titre: "L'objet manquant", consigne: "Un objet manque dans ta longue-vue : repère sa silhouette. Tes alliés lisent les poèmes de tes cartes vérité ; choisis celle qui parle de cet objet." },
    vespera: { titre: "L'objet manquant", consigne: "Un objet manque dans ta longue-vue : repère sa silhouette. Tes alliés lisent les poèmes de tes cartes vérité ; choisis celle qui parle de cet objet." },
    aria: { titre: "L'objet manquant", consigne: "Un objet manque dans ta longue-vue : repère sa silhouette. Tes alliés lisent les poèmes de tes cartes vérité ; choisis celle qui parle de cet objet." },
    sombrelune: { titre: "L'objet manquant", consigne: "Un objet manque dans ta longue-vue : repère sa silhouette. Tes alliés lisent les poèmes de tes cartes vérité ; choisis celle qui parle de cet objet." },
  },
  3: {
    ignis: { titre: 'Le mécanisme du pont', consigne: 'Place un engrenage sur chacun des 3 axes, puis actionne le levier.' },
    vespera: { titre: 'Les cristaux', consigne: 'Touche les 4 cristaux dans le bon ordre de couleurs.' },
    aria: { titre: 'Les dalles fragiles', consigne: 'Traverse la grille sans marcher sur une dalle fragile. Commence par la rangée du bas.' },
    sombrelune: { titre: 'La constellation des âges', consigne: "Relie les 6 étoiles dans l'ordre chronologique." },
  },
}

const g = (icone: Icone, heros: HerosId, bougies: number, imitation = false): Objet => ({ type: 'gravure', icone, marque: { heros, imitation }, bougies })

export const INDICES: Record<number, Record<HerosId, Indice[]>> = {
  1: {
    ignis: [
      { pour: 'vespera', lieu: '1', texte: 'Sur une plaque de fonte, un minerai gravé. Dans le coin, un tout petit chaudron. Une seule bougie allumée.', objet: g('minerai', 'vespera', 1) },
      { pour: null, lieu: '1', texte: "Une pierre avec un champignon. Dans le coin, un chaudron… posé à l'envers, on dirait. Deux bougies allumées.", objet: g('champignon', 'vespera', 2, true) },
      { pour: 'aria', lieu: '1', texte: 'Une enclume gravée, avec un petit bouclier dans l’angle. Une bougie brûle, les deux autres sont éteintes.', objet: g('enclume', 'aria', 1) },
      { pour: 'sombrelune', lieu: '1', texte: 'Une étoile sculptée dans la pierre. En haut, un masque minuscule. Une bougie allumée devant.', objet: g('etoile', 'sombrelune', 1) },
    ],
    vespera: [
      { pour: 'ignis', lieu: '1', texte: "Une flamme gravée dans la roche. Dans l'angle, un petit marteau. Une bougie allumée.", objet: g('flamme', 'ignis', 1) },
      { pour: 'aria', lieu: '1', texte: 'Une fiole sculptée, et un petit bouclier dans le coin. Deux bougies allumées.', objet: g('fiole', 'aria', 2) },
      { pour: null, lieu: '1', texte: 'Une épée gravée. Dans le coin, un bouclier avec une fissure. Les trois bougies brûlent.', objet: g('epee', 'aria', 3, true) },
      { pour: 'sombrelune', lieu: '1', texte: 'Une plume. Je distingue un masque minuscule en haut. Deux bougies allumées, une éteinte.', objet: g('plume', 'sombrelune', 2) },
    ],
    aria: [
      { pour: 'ignis', lieu: '1', texte: "Un engrenage scellé dans le muret. Un petit marteau dans l'angle. Deux bougies allumées.", objet: g('engrenage', 'ignis', 2) },
      { pour: 'vespera', lieu: '1', texte: 'Une fleur gravée, avec un chaudron minuscule dans le coin. Deux bougies brûlent.', objet: g('fleur', 'vespera', 2) },
      { pour: null, lieu: '1', texte: "Un coquillage. Dans le coin, un masque… avec un seul œil, je crois. Une bougie allumée.", objet: g('coquillage', 'sombrelune', 1, true) },
      { pour: 'sombrelune', lieu: '1', texte: 'Une couronne sculptée sur la fontaine, un petit masque en haut. Les trois bougies sont allumées.', objet: g('couronne', 'sombrelune', 3) },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '1', texte: "Une clé gravée sur la margelle. Un marteau minuscule dans l'angle. Trois bougies allumées.", objet: g('cle', 'ignis', 3) },
      { pour: null, lieu: '1', texte: 'Une épée. Dans le coin, un marteau dont le manche est cassé. Deux bougies allumées.', objet: g('epee', 'ignis', 2, true) },
      { pour: 'vespera', lieu: '1', texte: "De la poussière d'étoile gravée, avec un petit chaudron dans le coin. Les trois bougies brûlent.", objet: g('poussiere', 'vespera', 3) },
      { pour: 'aria', lieu: '1', texte: 'Un croissant de lune, un bouclier minuscule en haut. Trois bougies allumées.', objet: g('lune', 'aria', 3) },
    ],
  },
  2: { ignis: [], vespera: [], aria: [], sombrelune: [] },
  3: {
    ignis: [
      { pour: 'vespera', lieu: '3', texte: 'Un cristal vert sur un socle, avec le chiffre 1.', objet: { type: 'cristaux', couleurs: ['#3fa66a'], debut: 1 } },
      { pour: 'aria', lieu: '3', texte: 'Un parchemin avec une petite grille, trois colonnes sur deux rangées. Deux cases cochées à droite, l’une au-dessus de l’autre. En bas, une flèche.', objet: { type: 'dalles', cases: [[0, 2], [1, 2]], bout: 'depart' } },
      { pour: 'sombrelune', lieu: '3', texte: 'Un parchemin avec deux dessins : une flamme, une flèche, puis une enclume.', objet: { type: 'frise', icones: ['flamme', 'enclume'] } },
    ],
    vespera: [
      { pour: 'ignis', lieu: '3', texte: 'Un schéma bleu avec trois axes. Sur celui du haut, une roue carrée couleur cuivre.', objet: { type: 'schema', forme: 'carre', couleur: '#b87333', position: 'haut' } },
      { pour: 'aria', lieu: '3', texte: 'Une petite grille sur un parchemin : deux cases cochées au centre, l’une au-dessus de l’autre.', objet: { type: 'dalles', cases: [[0, 1], [1, 1]] } },
      { pour: 'sombrelune', lieu: '3', texte: 'Un parchemin : une enclume, une flèche, une fiole, une flèche, une couronne.', objet: { type: 'frise', icones: ['enclume', 'fiole', 'couronne'] } },
    ],
    aria: [
      { pour: 'ignis', lieu: '3', texte: 'Un schéma avec trois axes. Sur celui du milieu, une roue en étoile, gris acier.', objet: { type: 'schema', forme: 'etoile', couleur: '#8d99a6', position: 'milieu' } },
      { pour: 'vespera', lieu: '3', texte: 'Deux cristaux : un bleu marqué 2, un rouge marqué 3.', objet: { type: 'cristaux', couleurs: ['#3d7fd6', '#d6453d'], debut: 2 } },
      { pour: 'sombrelune', lieu: '3', texte: 'Un parchemin : un croissant de lune, une flèche, puis un phare.', objet: { type: 'frise', icones: ['lune', 'phare'] } },
    ],
    sombrelune: [
      { pour: 'ignis', lieu: '3', texte: 'Un schéma à trois axes. Sur celui du bas, une roue ronde, dorée comme du laiton.', objet: { type: 'schema', forme: 'rond', couleur: '#c9a14e', position: 'bas' } },
      { pour: 'vespera', lieu: '3', texte: 'Un cristal jaune marqué 4.', objet: { type: 'cristaux', couleurs: ['#e8b923'], debut: 4 } },
      { pour: 'aria', lieu: '3', texte: 'Une petite grille : deux cases cochées à gauche, l’une au-dessus de l’autre, et un drapeau tout en haut.', objet: { type: 'dalles', cases: [[0, 0], [1, 0]], bout: 'arrivee' } },
    ],
  },
}
