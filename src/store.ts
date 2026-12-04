import { create } from 'zustand'
import { BRUME_MAX, HEROS, type HerosId } from './data'
import { EMPLACEMENTS } from './plateau'
import { charger, sauver } from './storage'

export type Vue = 'table' | 'dessus'
export type Figurines = Record<HerosId, string>
export type Jetons = Record<string, number>

interface Pieces {
  figurines: Figurines
  jetons: Jetons
}

interface EtatJeu extends Pieces {
  vue: Vue
  demandeVue: number
  choisirVue: (vue: Vue) => void
  deplacerFigurine: (heros: HerosId, emplacement: string) => void
  poserJeton: (emplacement: string) => void
  retirerJeton: (emplacement: string) => void
  deplacerJeton: (de: string, vers: string) => void
  remettreEnPlace: () => void
}

const CLE = 'archipel-plateau'

function piecesInitiales(): Pieces {
  return {
    figurines: Object.fromEntries(HEROS.map((h) => [h.id, `${h.id}-1`])) as Figurines,
    jetons: {},
  }
}

export function totalBrume(jetons: Jetons) {
  return Object.values(jetons).reduce((somme, n) => somme + n, 0)
}

function chargerPieces(): Pieces {
  const initiales = piecesInitiales()
  const sauve = charger<Partial<Pieces>>(CLE, {})
  const figurines = { ...initiales.figurines }
  for (const h of HEROS) {
    const place = sauve.figurines?.[h.id]
    if (place && EMPLACEMENTS[place] && EMPLACEMENTS[place].type !== 'brume-quai') figurines[h.id] = place
  }
  const jetons: Jetons = {}
  for (const [place, n] of Object.entries(sauve.jetons ?? {})) {
    if (EMPLACEMENTS[place] && EMPLACEMENTS[place].type !== 'quai' && Number.isInteger(n) && n > 0) jetons[place] = n
  }
  return totalBrume(jetons) <= BRUME_MAX ? { figurines, jetons } : { figurines, jetons: {} }
}

function ajouter(jetons: Jetons, place: string, delta: number): Jetons {
  const suivant = { ...jetons, [place]: (jetons[place] ?? 0) + delta }
  if (suivant[place] <= 0) delete suivant[place]
  return suivant
}

export const useJeu = create<EtatJeu>((set) => ({
  ...chargerPieces(),
  vue: 'table',
  demandeVue: 0,
  choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),
  deplacerFigurine: (heros, emplacement) => set((e) => ({ figurines: { ...e.figurines, [heros]: emplacement } })),
  poserJeton: (emplacement) =>
    set((e) => (totalBrume(e.jetons) >= BRUME_MAX ? e : { jetons: ajouter(e.jetons, emplacement, 1) })),
  retirerJeton: (emplacement) => set((e) => (e.jetons[emplacement] ? { jetons: ajouter(e.jetons, emplacement, -1) } : e)),
  deplacerJeton: (de, vers) =>
    set((e) => (e.jetons[de] && de !== vers ? { jetons: ajouter(ajouter(e.jetons, de, -1), vers, 1) } : e)),
  remettreEnPlace: () => set(piecesInitiales()),
}))

useJeu.subscribe((e) => sauver(CLE, { figurines: e.figurines, jetons: e.jetons }))

export function lumiereDuPhare(brume: number) {
  return Math.max(0.08, 1 - brume / BRUME_MAX)
}
