import { create } from 'zustand'
import type { HerosId } from './data'
import { EMPLACEMENTS_BRUME, EMPLACEMENTS_FIGURINE, RESERVE } from './plateau'
import { useJeu } from './store'

export type Glisse =
  | { type: 'figurine'; id: HerosId; x: number; z: number }
  | { type: 'jeton'; origine: string; x: number; z: number }

interface EtatGlisse {
  glisse: Glisse | null
  cible: string | null
  saisir: (glisse: Glisse) => void
  bouger: (x: number, z: number) => void
  lacher: () => void
}

const SEUIL = 0.7
const SEUIL_RESERVE = 1.3

function trouverCible(g: Glisse): string | null {
  const candidats = g.type === 'figurine' ? EMPLACEMENTS_FIGURINE : EMPLACEMENTS_BRUME
  let meilleure: string | null = null
  let distance = SEUIL
  for (const c of candidats) {
    const d = Math.hypot(c.x - g.x, c.z - g.z)
    if (d < distance) {
      distance = d
      meilleure = c.id
    }
  }
  if (g.type === 'jeton' && Math.hypot(RESERVE.x - g.x, RESERVE.z - g.z) < SEUIL_RESERVE) return 'reserve'
  return meilleure
}

export const useGlisse = create<EtatGlisse>((set, get) => ({
  glisse: null,
  cible: null,
  saisir: (glisse) => set({ glisse, cible: trouverCible(glisse) }),
  bouger: (x, z) => {
    const g = get().glisse
    if (!g) return
    const suivant = { ...g, x, z }
    set({ glisse: suivant, cible: trouverCible(suivant) })
  },
  lacher: () => {
    const { glisse: g, cible } = get()
    set({ glisse: null, cible: null })
    if (!g) return
    const jeu = useJeu.getState()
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
