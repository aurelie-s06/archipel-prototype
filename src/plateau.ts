import { HEROS, type HerosId } from './data'

export const DISTANCE_ILE = 4.3
export const RAYON_ILE = 1.6
export const RAYON_QUAI = 1.3
export const RAYON_MER = 6.7
export const HAUT_ILE = 0.26
export const HAUT_QUAI = 0.3

export interface Case {
  id: string
  ile: HerosId
  nom: string
  court: string
  x: number
  z: number
}

export interface IlePlateau {
  id: HerosId
  nom: string
  couleur: string
  angle: number
  x: number
  z: number
  cases: Case[]
}

const ANGLES: Record<HerosId, number> = {
  ignis: (-3 * Math.PI) / 4,
  vespera: -Math.PI / 4,
  aria: Math.PI / 4,
  sombrelune: (3 * Math.PI) / 4,
}

function creerCases(id: HerosId, angle: number, cx: number, cz: number): Case[] {
  const autour = (decalage: number, rayon: number) => ({
    x: cx + Math.cos(angle + decalage) * rayon,
    z: cz + Math.sin(angle + decalage) * rayon,
  })
  return [
    { id: `${id}-1`, ile: id, nom: 'Case 1', court: '1', ...autour(-1.3, 0.82) },
    { id: `${id}-2`, ile: id, nom: 'Case 2', court: '2', ...autour(0, 0.82) },
    { id: `${id}-3`, ile: id, nom: 'Case 3', court: '3', ...autour(1.3, 0.82) },
    { id: `${id}-pont`, ile: id, nom: 'Bord du pont', court: 'Pont', ...autour(Math.PI, 1.0) },
  ]
}

export const ILES: IlePlateau[] = HEROS.map((h) => {
  const angle = ANGLES[h.id]
  const x = Math.cos(angle) * DISTANCE_ILE
  const z = Math.sin(angle) * DISTANCE_ILE
  return { id: h.id, nom: h.ile, couleur: h.couleur, angle, x, z, cases: creerCases(h.id, angle, x, z) }
})

export const CASES: Case[] = ILES.flatMap((ile) => ile.cases)

export const ENCOCHES = [
  { id: 'nord', nom: 'Nord', x: 0, z: -0.85 },
  { id: 'est', nom: 'Est', x: 0.85, z: 0 },
  { id: 'sud', nom: 'Sud', x: 0, z: 0.85 },
  { id: 'ouest', nom: 'Ouest', x: -0.85, z: 0 },
]
