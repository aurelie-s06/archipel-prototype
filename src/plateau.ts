import { HEROS, LIEUX, type HerosId } from './data'

export const DISTANCE_ILE = 4.3
export const RAYON_ILE = 1.6
export const RAYON_QUAI = 1.3
export const RAYON_MER = 6.7
export const HAUT_ILE = 0.26
export const HAUT_QUAI = 0.3
export const HAUT_CASE = HAUT_ILE + 0.04
export const EPAISSEUR_JETON = 0.05

export type TypeEmplacement = 'case' | 'quai' | 'brume-quai'

export interface Emplacement {
  id: string
  nom: string
  court: string
  type: TypeEmplacement
  ile: HerosId | null
  x: number
  y: number
  z: number
}

export interface IlePlateau {
  id: HerosId
  nom: string
  couleur: string
  angle: number
  x: number
  z: number
  cases: Emplacement[]
}

const ANGLES: Record<HerosId, number> = {
  ignis: (-3 * Math.PI) / 4,
  vespera: -Math.PI / 4,
  aria: Math.PI / 4,
  sombrelune: (3 * Math.PI) / 4,
}

function creerCases(id: HerosId, nomIle: string, angle: number, cx: number, cz: number): Emplacement[] {
  const autour = (decalage: number, rayon: number) => ({
    x: cx + Math.cos(angle + decalage) * rayon,
    y: HAUT_CASE,
    z: cz + Math.sin(angle + decalage) * rayon,
  })
  const base = { type: 'case' as const, ile: id }
  return [
    { ...base, id: `${id}-1`, nom: `${LIEUX[id]['1']} (${nomIle})`, court: '1', ...autour(-1.3, 0.82) },
    { ...base, id: `${id}-2`, nom: `${LIEUX[id]['2']} (${nomIle})`, court: '2', ...autour(0, 0.82) },
    { ...base, id: `${id}-3`, nom: `${LIEUX[id]['3']} (${nomIle})`, court: '3', ...autour(1.3, 0.82) },
    { ...base, id: `${id}-pont`, nom: `${LIEUX[id].pont} (${nomIle})`, court: 'Pont', ...autour(Math.PI, 1.0) },
  ]
}

export const ILES: IlePlateau[] = HEROS.map((h) => {
  const angle = ANGLES[h.id]
  const x = Math.cos(angle) * DISTANCE_ILE
  const z = Math.sin(angle) * DISTANCE_ILE
  return { id: h.id, nom: h.ile, couleur: h.couleur, angle, x, z, cases: creerCases(h.id, h.ile, angle, x, z) }
})

export const CASES: Emplacement[] = ILES.flatMap((ile) => ile.cases)

export const PLACES_QUAI: Emplacement[] = ILES.map((ile) => ({
  id: `quai-${ile.id}`,
  nom: `Quai, côté ${ile.nom}`,
  court: 'Quai',
  type: 'quai',
  ile: ile.id,
  x: Math.cos(ile.angle) * 1.0,
  y: HAUT_QUAI,
  z: Math.sin(ile.angle) * 1.0,
}))

export const BRUME_QUAI: Emplacement = {
  id: 'quai',
  nom: 'Quai du Phare',
  court: 'Quai',
  type: 'brume-quai',
  ile: null,
  x: 0,
  y: HAUT_QUAI,
  z: 1.15,
}

export const EMPLACEMENTS_FIGURINE = [...CASES, ...PLACES_QUAI]
export const EMPLACEMENTS_BRUME = [...CASES, BRUME_QUAI]

export const EMPLACEMENTS: Record<string, Emplacement> = Object.fromEntries(
  [...CASES, ...PLACES_QUAI, BRUME_QUAI].map((e) => [e.id, e])
)

export const RESERVE = { x: 7.9, z: -0.8 }

export const ENCOCHES = [
  { id: 'nord', nom: 'Nord', x: 0, z: -0.85 },
  { id: 'est', nom: 'Est', x: 0.85, z: 0 },
  { id: 'sud', nom: 'Sud', x: 0, z: 0.85 },
  { id: 'ouest', nom: 'Ouest', x: -0.85, z: 0 },
]


export const LARGEUR_TABLE = 22
export const PROFONDEUR_TABLE = 17
export const HAUT_MER = 0.04
export const LARGEUR_CARTE = 0.9
export const HAUTEUR_CARTE = 1.3
export const EPAISSEUR_CARTE = 0.012
export const PIOCHE = { x: 0, z: 7.5, rot: 0 }

const RANG_AVANT = 7.35
const RANG_ARRIERE = 8.7
const COTE: Record<HerosId, number> = { ignis: 1, vespera: -1, aria: 1, sombrelune: -1 }
const COLONNES = [-1.1, 0, 1.1]

function placeJoueur(heros: HerosId, distance: number, travers: number) {
  const angle = ILES.find((i) => i.id === heros)!.angle
  return {
    x: Math.cos(angle) * distance + Math.sin(angle) * travers,
    z: Math.sin(angle) * distance - Math.cos(angle) * travers,
    rot: Math.PI / 2 - angle,
  }
}

function colonne(heros: HerosId, rang: number) {
  return COLONNES[rang] - COTE[heros] * 0.1
}

export function placeDansZone(heros: HerosId, rang: number) {
  return placeJoueur(heros, RANG_ARRIERE, colonne(heros, Math.min(rang, 2)) + Math.max(0, rang - 2) * 0.15)
}

export function placeGuerie(heros: HerosId) {
  return placeJoueur(heros, RANG_AVANT, COTE[heros] * 2.35)
}

export function placePouvoir(heros: HerosId) {
  return placeJoueur(heros, 8.95, COTE[heros] * 2.5)
}

export function hauteurSol(x: number, z: number) {
  const r = Math.hypot(x, z)
  if (r < RAYON_QUAI) return HAUT_QUAI
  if (ILES.some((ile) => Math.hypot(x - ile.x, z - ile.z) < RAYON_ILE * 0.95)) return HAUT_ILE
  if (r < RAYON_MER) return HAUT_MER
  return 0
}

export function limiterATable(x: number, z: number) {
  return {
    x: Math.max(-LARGEUR_TABLE / 2 + 0.5, Math.min(LARGEUR_TABLE / 2 - 0.5, x)),
    z: Math.max(-PROFONDEUR_TABLE / 2 + 0.5, Math.min(PROFONDEUR_TABLE / 2 - 0.5, z)),
  }
}

export interface EmplacementRituel {
  id: string
  heros: HerosId
  numero: number
  x: number
  z: number
  rot: number
}

export const EMPLACEMENTS_RITUEL: EmplacementRituel[] = ILES.flatMap((ile) =>
  [0, 1, 2].map((rang) => ({ id: `rituel-${ile.id}-${rang + 1}`, heros: ile.id, numero: rang + 1, ...placeJoueur(ile.id, RANG_AVANT, colonne(ile.id, rang)) }))
)

export const MARCHE = { x: -9.5, z: 0, largeur: 3.2, profondeur: 7.3 }

export function placeAuMarche(rang: number) {
  const colonne = rang % 3
  const ligne = Math.floor(rang / 3)
  return { x: MARCHE.x - 1 + colonne, z: MARCHE.z - 2.8 + ligne * 1.4, rot: 0 }
}
