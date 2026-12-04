import type { HerosId } from '../data'

export interface Enigme {
  titre: string
  consigne: string
}

export interface Indice {
  pour: HerosId
  texte: string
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
    sombrelune: { titre: 'Le verrou final', consigne: 'Saisis les 3 mots de lumière dictés par tes alliés, puis la séquence des fragments encastrés autour du phare.' },
  },
}

export const INDICES: Record<number, Record<HerosId, Indice[]>> = {
  1: {
    ignis: [
      { pour: 'vespera', texte: 'Sur l’établi de la Fonderie, un minerai marqué ①.' },
      { pour: 'aria', texte: 'Une enclume gravée dans le métal, avec le chiffre I.' },
      { pour: 'sombrelune', texte: "Par la fenêtre de l'Atelier : un triangle d'étoiles, vers le Nord-Ouest." },
    ],
    vespera: [
      { pour: 'ignis', texte: 'Le thermomètre de la Grotte indique 3, sur la graduation rouge.' },
      { pour: 'aria', texte: 'Une fiole gravée dans la roche, avec le chiffre II.' },
      { pour: 'sombrelune', texte: "Par la fissure du Gouffre : une croix d'étoiles, à l'Est." },
    ],
    aria: [
      { pour: 'ignis', texte: 'Le cadran de la Tour indique 5, avec une aiguille bleue.' },
      { pour: 'vespera', texte: 'Dans le jardin des Remparts, une fleur marquée ②.' },
      { pour: 'sombrelune', texte: "Par la meurtrière : un arc d'étoiles, au Sud." },
    ],
    sombrelune: [
      { pour: 'ignis', texte: 'Le bassin aux reflets verts : 4 cercles flottent à sa surface.' },
      { pour: 'vespera', texte: "Sur la Coupole, de la poussière d'étoile marquée ③." },
      { pour: 'aria', texte: 'Un croissant de lune gravé sur le télescope, avec le chiffre III.' },
    ],
  },
  2: { ignis: [], vespera: [], aria: [], sombrelune: [] },
  3: {
    ignis: [
      { pour: 'vespera', texte: 'Le premier cristal à toucher est vert.' },
      { pour: 'aria', texte: '« Au départ, deux dalles côté droit. »' },
      { pour: 'sombrelune', texte: "« Le Premier feu brilla avant l'Ère des Forges. »" },
    ],
    vespera: [
      { pour: 'ignis', texte: 'Schéma gravé : en haut, un engrenage carré en cuivre.' },
      { pour: 'aria', texte: '« Au milieu, deux dalles au centre. »' },
      { pour: 'sombrelune', texte: '« Après les Forges vinrent les Failles, puis la Citadelle. »' },
    ],
    aria: [
      { pour: 'ignis', texte: 'Schéma gravé : au milieu, un engrenage en étoile, en acier.' },
      { pour: 'vespera', texte: 'Ensuite le cristal bleu, puis le rouge.' },
      { pour: 'sombrelune', texte: "« L'Observatoire s'éleva juste avant l'Allumage du Phare. »" },
    ],
    sombrelune: [
      { pour: 'ignis', texte: 'Schéma gravé : en bas, un engrenage rond en laiton.' },
      { pour: 'vespera', texte: 'Le cristal jaune se touche en dernier.' },
      { pour: 'aria', texte: '« À la fin, à gauche jusqu’au bout. »' },
    ],
  },
  4: {
    ignis: [
      { pour: 'vespera', texte: 'La fiole doit pencher de plus de 30°.' },
      { pour: 'aria', texte: 'Miroir 1 : vers le Nord-Est.' },
    ],
    vespera: [
      { pour: 'ignis', texte: "Anneau extérieur : la flamme." },
      { pour: 'aria', texte: 'Miroir 2 : vers le Sud.' },
    ],
    aria: [
      { pour: 'ignis', texte: "Anneau du milieu : l'opale." },
      { pour: 'vespera', texte: 'Jamais au-delà de 45°.' },
    ],
    sombrelune: [
      { pour: 'ignis', texte: 'Anneau intérieur : la lune.' },
      { pour: 'vespera', texte: 'Tiens la position 10 secondes sans trembler.' },
      { pour: 'aria', texte: "Miroir 3 : vers l'Ouest." },
    ],
  },
}
