import { create } from 'zustand'
import { BONUS, BRUME_MAX, DUREE_PAR_DEFAUT, ETAPES, HEROS, MALUS, brumesPourDe, type Evenement, type HerosId } from './data'
import { BRUME_QUAI, CASES, EMPLACEMENTS } from './plateau'
import { charger, sauver } from './storage'
import { MINUTE, formater, restantDe } from './temps'

export type Vue = 'table' | 'dessus'
export type Figurines = Record<HerosId, string>
export type Jetons = Record<string, number>
export type Statut = 'en-cours' | 'victoire' | 'defaite'
export type TypeEntree = 'info' | 'bonus' | 'malus' | 'victoire' | 'defaite'
export type TypeLancer = 'ombre' | 'evenement'

export interface Entree {
  id: string
  chrono: string
  texte: string
  type: TypeEntree
}

export type Resultat =
  | { type: 'ombre'; face: number; lieux: string[]; protegee: HerosId | null }
  | { type: 'evenement'; face: number; bonus: boolean; carte: Evenement; lieux: string[] }

export type Choix = { type: 'cristal'; restant: number } | { type: 'bouclier' } | null

interface Pieces {
  figurines: Figurines
  jetons: Jetons
}

interface Partie {
  dureeMin: number
  restantMs: number
  finA: number | null
  etape: number
  statut: Statut
  motif: string | null
  bouclier: HerosId | null
  journal: Entree[]
  resultat: Resultat | null
  choix: Choix
}

interface De {
  id: number
  type: TypeLancer | null
  face: number
  roule: boolean
}

interface EtatJeu extends Pieces, Partie {
  vue: Vue
  demandeVue: number
  de: De
  marques: { ids: string[]; id: number }
  clignote: number
  choisirVue: (vue: Vue) => void
  deplacerFigurine: (heros: HerosId, emplacement: string) => void
  poserJeton: (emplacement: string) => void
  retirerJeton: (emplacement: string) => void
  deplacerJeton: (de: string, vers: string) => void
  demarrer: () => void
  pause: () => void
  changerDuree: (minutes: number) => void
  changerEtape: (etape: number) => void
  nouvellePartie: () => void
  victoire: () => void
  erreurCarte: () => void
  lancerDe: (type: TypeLancer) => void
  resoudreDe: () => void
  choisirBouclier: (heros: HerosId) => void
  retirerCristal: (emplacement: string) => void
  passerChoix: () => void
  verifierFin: () => void
  effacerMarques: (id: number) => void
}

const CLE_PIECES = 'archipel-plateau'
const CLE_PARTIE = 'archipel-partie'

function piecesInitiales(): Pieces {
  return {
    figurines: Object.fromEntries(HEROS.map((h) => [h.id, `${h.id}-1`])) as Figurines,
    jetons: {},
  }
}

function partieInitiale(dureeMin = DUREE_PAR_DEFAUT): Partie {
  return {
    dureeMin,
    restantMs: dureeMin * MINUTE,
    finA: null,
    etape: 1,
    statut: 'en-cours',
    motif: null,
    bouclier: null,
    journal: [],
    resultat: null,
    choix: null,
  }
}

export function totalBrume(jetons: Jetons) {
  return Object.values(jetons).reduce((somme, n) => somme + n, 0)
}

export function partieCommencee(p: Partie) {
  return p.finA !== null || p.journal.length > 0
}

function chargerPieces(): Pieces {
  const initiales = piecesInitiales()
  const sauve = charger<Partial<Pieces>>(CLE_PIECES, {})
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

function chargerPartie(): Partie {
  const sauve = charger<Partial<Partie>>(CLE_PARTIE, {})
  const partie = { ...partieInitiale(), ...sauve }
  if (!Array.isArray(partie.journal)) partie.journal = []
  return partie
}

function ajouter(jetons: Jetons, place: string, delta: number): Jetons {
  const suivant = { ...jetons, [place]: (jetons[place] ?? 0) + delta }
  if (suivant[place] <= 0) delete suivant[place]
  return suivant
}

function melanger<T>(liste: T[]) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

function entree(p: Partie, texte: string, type: TypeEntree = 'info'): Entree[] {
  const e = { id: `${Date.now()}-${Math.random()}`, chrono: formater(restantDe(p)), texte, type }
  return [e, ...p.journal].slice(0, 80)
}

function nomIle(id: HerosId | null) {
  return HEROS.find((h) => h.id === id)?.ile ?? ''
}

function poserPlusieurs(jetons: Jetons, lieux: string[]) {
  let suivant = jetons
  const poses: string[] = []
  for (const lieu of lieux) {
    if (totalBrume(suivant) >= BRUME_MAX) break
    suivant = ajouter(suivant, lieu, 1)
    poses.push(lieu)
  }
  return { jetons: suivant, poses }
}

function nomsLieux(ids: string[]) {
  return ids.map((id) => EMPLACEMENTS[id].nom).join(' ; ')
}

export const useJeu = create<EtatJeu>((set, get) => {
  const terminer = (statut: Statut, motif: string) =>
    set((e) => ({
      restantMs: restantDe(e),
      finA: null,
      statut,
      motif,
      choix: null,
      journal: entree(e, motif, statut === 'victoire' ? 'victoire' : 'defaite'),
    }))

  const noter = (texte: string, type: TypeEntree = 'info') => set((e) => ({ journal: entree(e, texte, type) }))

  return {
    ...chargerPieces(),
    ...chargerPartie(),
    vue: 'table',
    demandeVue: 0,
    de: { id: 0, type: null, face: 1, roule: false },
    marques: { ids: [], id: 0 },
    clignote: 0,

    choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),
    deplacerFigurine: (heros, emplacement) => set((e) => ({ figurines: { ...e.figurines, [heros]: emplacement } })),
    poserJeton: (emplacement) => {
      set((e) => (totalBrume(e.jetons) >= BRUME_MAX ? e : { jetons: ajouter(e.jetons, emplacement, 1) }))
      get().verifierFin()
    },
    retirerJeton: (emplacement) => set((e) => (e.jetons[emplacement] ? { jetons: ajouter(e.jetons, emplacement, -1) } : e)),
    deplacerJeton: (de, vers) =>
      set((e) => (e.jetons[de] && de !== vers ? { jetons: ajouter(ajouter(e.jetons, de, -1), vers, 1) } : e)),

    demarrer: () =>
      set((e) => {
        if (e.finA || e.statut !== 'en-cours' || e.restantMs <= 0) return e
        const suivant = { ...e, finA: Date.now() + e.restantMs }
        return { finA: suivant.finA, journal: entree(suivant, partieCommencee(e) ? 'Reprise.' : 'La partie commence.') }
      }),
    pause: () =>
      set((e) => {
        if (!e.finA) return e
        const restantMs = restantDe(e)
        return { restantMs, finA: null, journal: entree({ ...e, restantMs, finA: null }, 'Pause.') }
      }),
    changerDuree: (minutes) =>
      set((e) => {
        if (partieCommencee(e)) return e
        const m = Math.min(120, Math.max(5, Math.round(minutes) || DUREE_PAR_DEFAUT))
        return { dureeMin: m, restantMs: m * MINUTE }
      }),
    changerEtape: (etape) =>
      set((e) => (e.etape === etape ? e : { etape, journal: entree(e, `Étape ${etape} : ${ETAPES[etape - 1].titre}.`) })),
    nouvellePartie: () =>
      set((e) => ({
        ...piecesInitiales(),
        ...partieInitiale(e.dureeMin),
        de: { ...e.de, type: null, roule: false },
        marques: { ids: [], id: e.marques.id + 1 },
      })),
    victoire: () => {
      if (get().statut === 'en-cours') terminer('victoire', "Le Grand Phare s'allume : l'Archipel est sauvé !")
    },
    erreurCarte: () => {
      const e = get()
      if (e.statut !== 'en-cours') return
      set((s) => ({
        jetons: totalBrume(s.jetons) < BRUME_MAX ? ajouter(s.jetons, BRUME_QUAI.id, 1) : s.jetons,
        clignote: Date.now(),
        marques: { ids: [BRUME_QUAI.id], id: s.marques.id + 1 },
        journal: entree(s, 'Mauvaise carte vérité : +1 brume sur le Quai du Phare.', 'malus'),
      }))
      get().verifierFin()
    },

    lancerDe: (type) =>
      set((e) => {
        if (e.de.roule || e.statut !== 'en-cours' || e.choix) return e
        return { de: { id: e.de.id + 1, type, face: 1 + Math.floor(Math.random() * 6), roule: true }, resultat: null }
      }),

    resoudreDe: () => {
      const e = get()
      if (!e.de.roule || !e.de.type) return
      const { face, type } = e.de
      set({ de: { ...e.de, roule: false } })
      if (e.statut !== 'en-cours') return

      if (type === 'ombre') {
        const nombre = brumesPourDe(face)
        const possibles = CASES.filter((c) => c.ile !== e.bouclier).map((c) => c.id)
        const { jetons, poses } = poserPlusieurs(e.jetons, melanger(possibles).slice(0, nombre))
        const protegee = e.bouclier
        set((s) => {
          let journal = entree(s, `Tour de l'Ombre, dé ${face} : ${nombre} brume${nombre > 1 ? 's' : ''} sur ${nomsLieux(poses) || 'aucun lieu'}.`, 'malus')
          if (protegee) journal = entree({ ...s, journal }, `${nomIle(protegee)} était protégée par le bouclier.`, 'bonus')
          return {
            jetons,
            bouclier: null,
            resultat: { type: 'ombre', face, lieux: poses, protegee },
            marques: { ids: poses, id: s.marques.id + 1 },
            journal,
          }
        })
        get().verifierFin()
        return
      }

      const bonus = face % 2 === 0
      const liste = bonus ? BONUS : MALUS
      const carte = liste[Math.floor(Math.random() * liste.length)]
      set((s) => ({
        resultat: { type: 'evenement', face, bonus, carte, lieux: [] },
        journal: entree(s, `Événement, dé ${face} : ${bonus ? 'bonus' : 'malus'} « ${carte.titre} ».`, bonus ? 'bonus' : 'malus'),
      }))

      const effet = carte.effet
      if (effet?.minutes) {
        const delta = effet.minutes * MINUTE
        set((s) => (s.finA ? { finA: s.finA + delta } : { restantMs: Math.max(0, s.restantMs + delta) }))
      }
      if (effet?.brume && effet.brume > 0) {
        const { jetons, poses } = poserPlusieurs(get().jetons, melanger(CASES.map((c) => c.id)).slice(0, effet.brume))
        set((s) => ({
          jetons,
          resultat: { type: 'evenement', face, bonus, carte, lieux: poses },
          marques: { ids: poses, id: s.marques.id + 1 },
          journal: entree(s, `Brume posée sur ${nomsLieux(poses) || 'aucun lieu'}.`, 'malus'),
        }))
      }
      if (effet?.brume && effet.brume < 0) {
        if (totalBrume(get().jetons) > 0) set({ choix: { type: 'cristal', restant: -effet.brume } })
        else noter('Aucune brume à retirer.')
      }
      if (effet?.bouclier) set({ choix: { type: 'bouclier' } })
      get().verifierFin()
    },

    choisirBouclier: (heros) =>
      set((e) => ({ bouclier: heros, choix: null, journal: entree(e, `Bouclier protecteur posé sur ${nomIle(heros)}.`, 'bonus') })),
    retirerCristal: (emplacement) =>
      set((e) => {
        if (e.choix?.type !== 'cristal' || !e.jetons[emplacement]) return e
        const retires = Math.min(e.choix.restant, e.jetons[emplacement])
        return {
          jetons: ajouter(e.jetons, emplacement, -retires),
          choix: null,
          journal: entree(e, `Cristal de lumière : −${retires} brume sur ${EMPLACEMENTS[emplacement].nom}.`, 'bonus'),
        }
      }),
    passerChoix: () => set({ choix: null }),

    verifierFin: () => {
      const e = get()
      if (e.statut !== 'en-cours') return
      if (totalBrume(e.jetons) >= BRUME_MAX) terminer('defaite', "La brume a tout recouvert : le phare s'est éteint.")
      else if (e.finA && restantDe(e) <= 0) terminer('defaite', 'Le temps est écoulé : la brume a gagné.')
    },
    effacerMarques: (id) => set((e) => (e.marques.id === id ? { marques: { ids: [], id } } : e)),
  }
})

useJeu.subscribe((e) => {
  sauver(CLE_PIECES, { figurines: e.figurines, jetons: e.jetons })
  sauver(CLE_PARTIE, {
    dureeMin: e.dureeMin,
    restantMs: e.restantMs,
    finA: e.finA,
    etape: e.etape,
    statut: e.statut,
    motif: e.motif,
    bouclier: e.bouclier,
    journal: e.journal,
    resultat: e.resultat,
    choix: e.choix,
  })
})

export function lumiereDuPhare(brume: number, statut: Statut) {
  if (statut === 'victoire') return 1.6
  if (statut === 'defaite') return 0
  return Math.max(0.08, 1 - brume / BRUME_MAX)
}
