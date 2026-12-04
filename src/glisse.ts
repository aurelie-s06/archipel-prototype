import { create } from 'zustand'
import type { HerosId, Symbole } from './data'
import { EMPLACEMENTS_BRUME, EMPLACEMENTS_FIGURINE, ENCOCHES, RESERVE } from './plateau'
import { useJeu } from './store'

export type Glisse =
  | { type: 'figurine'; id: HerosId; x: number; z: number; dx: number; dz: number }
  | { type: 'jeton'; origine: string; x: number; z: number; dx: number; dz: number }
  | { type: 'carte'; id: string; x: number; z: number; dx: number; dz: number }
  | { type: 'fragment'; id: Symbole; x: number; z: number; dx: number; dz: number }

interface EtatGlisse {
  glisse: Glisse | null
  cible: string | null
  saisir: (glisse: Glisse) => void
  bouger: (x: number, z: number) => void
  lacher: (clic: boolean) => void
}

const SEUIL = 0.7
const SEUIL_RESERVE = 1.3
const SEUIL_ENCOCHE = 0.45

function plusProche(liste: { id: string; x: number; z: number }[], x: number, z: number, seuil: number) {
  let meilleure: string | null = null
  let distance = seuil
  for (const c of liste) {
    const d = Math.hypot(c.x - x, c.z - z)
    if (d < distance) {
      distance = d
      meilleure = c.id
    }
  }
  return meilleure
}

function trouverCible(g: Glisse): string | null {
  const x = g.x + g.dx
  const z = g.z + g.dz
  if (g.type === 'figurine') return plusProche(EMPLACEMENTS_FIGURINE, x, z, SEUIL)
  if (g.type === 'fragment') return plusProche(ENCOCHES, x, z, SEUIL_ENCOCHE)
  if (g.type === 'carte') return null
  if (Math.hypot(RESERVE.x - x, RESERVE.z - z) < SEUIL_RESERVE) return 'reserve'
  return plusProche(EMPLACEMENTS_BRUME, x, z, SEUIL)
}

export const useGlisse = create<EtatGlisse>((set, get) => ({
  glisse: null,
  cible: null,
  saisir: (glisse) => set({ glisse, cible: null }),
  bouger: (x, z) => {
    const g = get().glisse
    if (!g) return
    const suivant = { ...g, x, z }
    set({ glisse: suivant, cible: trouverCible(suivant) })
  },
  lacher: (clic) => {
    const { glisse: g, cible } = get()
    set({ glisse: null, cible: null })
    if (!g) return
    const jeu = useJeu.getState()
    const x = g.x + g.dx
    const z = g.z + g.dz

    if (g.type === 'carte') {
      if (clic) jeu.retournerCarte(g.id)
      else jeu.deplacerCarte(g.id, x, z)
      return
    }
    if (clic) return
    if (g.type === 'fragment') {
      if (cible) jeu.encastrerFragment(g.id, cible)
      else jeu.poserFragment(g.id, x, z)
      return
    }
    if (g.type === 'figurine') {
      if (cible) jeu.deplacerFigurine(g.id, cible)
      return
    }
    if (g.origine === 'reserve') {
      if (cible && cible !== 'reserve') jeu.poserJeton(cible)
      return
    }
    if (!cible || cible === 'reserve') jeu.retirerJeton(g.origine)
    else jeu.deplacerJeton(g.origine, cible)
  },
}))
