import { HEROS, type HerosId } from './data'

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
    { ...base, id: `${id}-1`, nom: `${nomIle}, case 1`, court: '1', ...autour(-1.3, 0.82) },
    { ...base, id: `${id}-2`, nom: `${nomIle}, case 2`, court: '2', ...autour(0, 0.82) },
    { ...base, id: `${id}-3`, nom: `${nomIle}, case 3`, court: '3', ...autour(1.3, 0.82) },
    { ...base, id: `${id}-pont`, nom: `${nomIle}, bord du pont`, court: 'Pont', ...autour(Math.PI, 1.0) },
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
  x: Math.cos((3 * Math.PI) / 8) * 0.98,
  y: HAUT_QUAI,
  z: Math.sin((3 * Math.PI) / 8) * 0.98,
}

export const EMPLACEMENTS_FIGURINE = [...CASES, ...PLACES_QUAI]
export const EMPLACEMENTS_BRUME = [...CASES, BRUME_QUAI]

export const EMPLACEMENTS: Record<string, Emplacement> = Object.fromEntries(
  [...CASES, ...PLACES_QUAI, BRUME_QUAI].map((e) => [e.id, e])
)

export const RESERVE = { x: 7.7, z: 0.4 }

export const ENCOCHES = [
  { id: 'nord', nom: 'Nord', x: 0, z: -0.85 },
  { id: 'est', nom: 'Est', x: 0.85, z: 0 },
  { id: 'sud', nom: 'Sud', x: 0, z: 0.85 },
  { id: 'ouest', nom: 'Ouest', x: -0.85, z: 0 },
]

export const PLATEAU_DE = { x: -7.3, z: 1.5 }
