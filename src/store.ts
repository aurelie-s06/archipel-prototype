import { create } from 'zustand'
import { BRUME_MAX } from './data'

export type Vue = 'table' | 'dessus'

interface EtatJeu {
  vue: Vue
  demandeVue: number
  brume: number
  choisirVue: (vue: Vue) => void
}

export const useJeu = create<EtatJeu>((set) => ({
  vue: 'table',
  demandeVue: 0,
  brume: 0,
  choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),
}))

export function lumiereDuPhare(brume: number) {
  return Math.max(0.08, 1 - brume / BRUME_MAX)
}
