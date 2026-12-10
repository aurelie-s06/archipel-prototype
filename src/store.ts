import { create } from 'zustand'
import { BRUME_DEPART, CARTES, DUREE_PAR_DEFAUT, ETAPES, FRAGMENTS, HEROS, INGREDIENTS, JETONS_BRUME, LIEUX, POUVOIRS, destinataireCarte, type HerosId, type Lieu, type Symbole } from './data'
import { BRUME_QUAI, CASES, EMPLACEMENTS, EMPLACEMENTS_RITUEL, ENCOCHES, ILES, PIOCHE, PLACES_QUAI, limiterATable, placeAuMarche, placeDansZone } from './plateau'
import { ENIGMES, INDICES } from './longuevue/contenu'
import { charger, sauver } from './storage'
import { MINUTE, formater, restantDe } from './temps'

export type Vue = 'table' | 'dessus'
export type Figurines = Record<HerosId, string>
export type Jetons = Record<string, number>
export type Statut = 'en-cours' | 'victoire' | 'defaite'
export type TypeEntree = 'info' | 'bonus' | 'malus' | 'victoire' | 'defaite'

export interface Entree {
  id: string
  chrono: string
  texte: string
  type: TypeEntree
}

export interface EtatCarte {
  x: number
  z: number
  rot: number
  recto: boolean
  ordre: number
}

export interface EtatFragment {
  encoche: string | null
  x: number
  z: number
}

export interface Maree {
  cible: string
  heros: HerosId
  texte: string
  tireA: number
}

export interface EtatIngredient {
  x: number
  z: number
  rot: number
  place: string | null
  ordre: number
}

export type Cartes = Record<string, EtatCarte>
export type Ingredients = Record<string, EtatIngredient>
export type Fragments = Record<Symbole, EtatFragment>

interface Pieces {
  figurines: Figurines
  jetons: Jetons
  cartes: Cartes
  fragments: Fragments
  ingredients: Ingredients
}

interface Partie {
  commencee: boolean
  dureeMin: number
  restantMs: number
  finA: number | null
  etape: number
  statut: Statut
  motif: string | null
  journal: Entree[]
  resolues: Record<string, boolean>
  pouvoirs: Record<HerosId, boolean>
  visions: Record<string, boolean>
  notes: Record<string, boolean>
  marees: number
  maree: Maree | null
}

export type Ciblage = { heros: HerosId; restant: number } | null

interface EtatJeu extends Pieces, Partie {
  vue: Vue
  demandeVue: number
  marques: { ids: string[]; id: number }
  clignote: number
  longueVue: HerosId | null
  ciblage: Ciblage
  alerte: { texte: string; id: number } | null
  mareeAuto: boolean
  carteLue: string | null
  retourScan: { id: string; juste: boolean } | null
  toucherCarte: (id: string) => void
  fermerCarte: () => void
  scannerCarte: (id: string) => void
  ouvrirLongueVue: (heros: HerosId | null) => void
  resoudre: (heros: HerosId, etape: number) => void
  choisirVue: (vue: Vue) => void
  deplacerFigurine: (heros: HerosId, emplacement: string) => void
  noter: (heros: HerosId, etape: number, index: number) => void
  lancerPartie: () => void
  demarrer: () => void
  pause: () => void
  changerDuree: (minutes: number) => void
  changerEtape: (etape: number) => void
  nouvellePartie: () => void
  erreurCarte: () => void
  utiliserPouvoir: (heros: HerosId) => void
  retirerAvecPouvoir: (emplacement: string) => void
  accorderVision: (allie: HerosId) => void
  terminerPouvoir: () => void
  saisirCode: (code: Symbole[]) => boolean
  verifierFin: () => void
  verifierMaree: () => void
  tirerMaree: (cible?: string, heros?: HerosId) => void
  poserMaree: (tardif?: boolean) => void
  activerMaree: (actif: boolean) => void
  effacerMarques: (id: number) => void
  signaler: (texte: string) => void
  deplacerCarte: (id: string, x: number, z: number) => void
  deplacerIngredient: (id: string, x: number, z: number, place: string | null) => void
  retournerCarte: (id: string) => void
  encastrerFragment: (id: Symbole, encoche: string) => void
  poserFragment: (id: Symbole, x: number, z: number) => void
}

const CLE_PIECES = 'archipel-plateau-v4'
const CLE_PARTIE = 'archipel-partie-v4'

export const CHEMIN = ['1', '2', '3', 'pont'] as const
export const INTERVALLE_MAREE = 3 * MINUTE
export const DELAI_POSE = 20000
const ORDRE_MAREE: HerosId[] = ['ignis', 'vespera', 'aria', 'sombrelune']
const PHRASES_MAREE = ['La brume monte sur', "L'Ombre souffle sur", 'Un brouillard glacé recouvre', 'Les nappes grises avalent']
export const QUAI = 5

export function rangDe(heros: HerosId, emplacement: string) {
  if (emplacement === `quai-${heros}`) return QUAI
  const i = CHEMIN.findIndex((c) => `${heros}-${c}` === emplacement)
  return i < 0 ? -1 : i + 1
}

export function emplacementDuRang(heros: HerosId, rang: number) {
  return rang === QUAI ? `quai-${heros}` : `${heros}-${CHEMIN[rang - 1]}`
}

export function lieuDe(heros: HerosId, emplacement: string): Lieu | null {
  const rang = rangDe(heros, emplacement)
  return rang > 0 && rang < QUAI ? CHEMIN[rang - 1] : null
}

export function nomEmplacement(heros: HerosId, emplacement: string) {
  const lieu = lieuDe(heros, emplacement)
  return lieu ? LIEUX[heros][lieu] : 'Le Quai du Phare'
}

function cartesEnPioche(): Cartes {
  return Object.fromEntries(
    CARTES.map((c, i) => [c.id, { x: PIOCHE.x + (Math.random() - 0.5) * 0.06, z: PIOCHE.z + (Math.random() - 0.5) * 0.06, rot: PIOCHE.rot, recto: false, ordre: i }])
  )
}

function cartesDistribuees(): Cartes {
  const rangs: Partial<Record<HerosId, number>> = {}
  const cartes: Cartes = {}
  CARTES.forEach((c, i) => {
    const joueur = destinataireCarte(c)
    const rang = rangs[joueur] ?? 0
    rangs[joueur] = rang + 1
    cartes[c.id] = { ...placeDansZone(joueur, rang), recto: false, ordre: i }
  })
  return cartes
}

function fragmentsInitiaux(): Fragments {
  return Object.fromEntries(
    FRAGMENTS.map((f) => {
      const place = PLACES_QUAI.find((p) => p.id === `quai-${f.ile}`)!
      const angle = Math.atan2(place.z, place.x) + 0.42
      const r = Math.hypot(place.x, place.z)
      return [f.id, { encoche: null, x: Math.cos(angle) * r, z: Math.sin(angle) * r }]
    })
  ) as Fragments
}

function ingredientsAuMarche(): Ingredients {
  return Object.fromEntries(INGREDIENTS.map((ing, i) => [ing.id, { ...placeAuMarche(i), place: null, ordre: i }]))
}

function piecesInitiales(): Pieces {
  return {
    figurines: Object.fromEntries(HEROS.map((h) => [h.id, `${h.id}-1`])) as Figurines,
    jetons: { ...BRUME_DEPART },
    cartes: cartesEnPioche(),
    fragments: fragmentsInitiaux(),
    ingredients: ingredientsAuMarche(),
  }
}

function auDessus(cartes: Cartes, id: string): Cartes {
  const ordonnees = Object.entries(cartes)
    .filter(([cle]) => cle !== id)
    .sort(([, a], [, b]) => a.ordre - b.ordre)
  const suivant: Cartes = {}
  ordonnees.forEach(([cle, c], i) => (suivant[cle] = { ...c, ordre: i }))
  suivant[id] = { ...cartes[id], ordre: ordonnees.length }
  return suivant
}

function estNombre(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n)
}

function tousActifs() {
  return Object.fromEntries(HEROS.map((h) => [h.id, true])) as Record<HerosId, boolean>
}

function partieInitiale(dureeMin = DUREE_PAR_DEFAUT): Partie {
  return {
    commencee: false,
    dureeMin,
    restantMs: dureeMin * MINUTE,
    finA: null,
    etape: 1,
    statut: 'en-cours',
    motif: null,
    journal: [],
    resolues: {},
    pouvoirs: tousActifs(),
    visions: {},
    notes: {},
    marees: 0,
    maree: null,
  }
}

export function ecoule(e: Pick<Partie, 'dureeMin' | 'finA' | 'restantMs'>, maintenant = Date.now()) {
  return e.dureeMin * MINUTE - restantDe(e, maintenant)
}

export function prisDansLaBrume(e: Pick<EtatJeu, 'figurines' | 'jetons'>, heros: HerosId) {
  return Boolean(e.jetons[e.figurines[heros]])
}

export function totalBrume(jetons: Jetons) {
  return Object.values(jetons).reduce((somme, n) => somme + n, 0)
}

export function etapeTerminee(resolues: Record<string, boolean>, etape: number) {
  return HEROS.every((h) => resolues[`${h.id}-${etape}`])
}

export function etapeDebloquee(resolues: Record<string, boolean>, etape: number) {
  for (let n = 1; n < etape; n++) if (!etapeTerminee(resolues, n)) return false
  return etape >= 1 && etape <= ETAPES.length
}

export function herosEnAttente(resolues: Record<string, boolean>, etape: number) {
  return HEROS.filter((h) => !resolues[`${h.id}-${etape}`])
}

type VueJeu = Pick<EtatJeu, 'figurines' | 'jetons' | 'etape'>

export function obstacle(e: VueJeu, heros: HerosId, cible: string) {
  const rang = rangDe(heros, cible)
  if (rang < 0) return `${nomHeros(heros)} ne peut se déplacer que sur son île.`
  if (cible === e.figurines[heros]) return null
  if (e.jetons[e.figurines[heros]]) return `${nomHeros(heros)} est pris dans la brume : un allié doit d'abord la dissiper.`
  if (rang === QUAI) {
    if (e.etape < 4) return "Le Quai du Phare ne s'ouvre qu'à l'étape IV."
    if (e.jetons[`${heros}-pont`]) return `${LIEUX[heros].pont} est dans la brume : impossible de traverser le pont.`
    return null
  }
  if (e.jetons[cible]) return `${nomEmplacement(heros, cible)} est dans la brume : un pouvoir doit d'abord la dissiper.`
  return null
}

export function indicesCaches(e: Pick<EtatJeu, 'jetons' | 'etape' | 'notes' | 'visions'>, heros: HerosId) {
  if (e.visions[`${heros}-${e.etape}`]) return []
  return INDICES[e.etape][heros].filter((indice, i) => e.jetons[`${heros}-${indice.lieu}`] && !e.notes[`${heros}-${e.etape}-${i}`])
}

export function ciblesPouvoir(jetons: Jetons, heros: HerosId) {
  const cible = POUVOIRS[heros].cible
  return Object.keys(jetons).filter((id) => {
    if (!jetons[id]) return false
    if (cible === 'pont') return id.endsWith('-pont')
    if (cible === 'quai') return id === BRUME_QUAI.id
    if (cible === 'ile') return EMPLACEMENTS[id]?.type === 'case'
    return false
  })
}

export function codeFinalPret(e: Pick<EtatJeu, 'resolues' | 'fragments'>) {
  return etapeTerminee(e.resolues, 4) && FRAGMENTS.every((f) => e.fragments[f.id].encoche)
}

function chargerPieces(): Pieces {
  const initiales = piecesInitiales()
  const sauve = charger<Partial<Pieces>>(CLE_PIECES, {})
  const figurines = { ...initiales.figurines }
  for (const h of HEROS) {
    const place = sauve.figurines?.[h.id]
    if (place && rangDe(h.id, place) > 0) figurines[h.id] = place
  }
  let jetons: Jetons = initiales.jetons
  if (sauve.jetons) {
    jetons = {}
    for (const [place, n] of Object.entries(sauve.jetons)) {
      if (EMPLACEMENTS[place] && EMPLACEMENTS[place].type !== 'quai' && Number.isInteger(n) && n > 0) jetons[place] = n
    }
    if (totalBrume(jetons) > JETONS_BRUME) jetons = initiales.jetons
  }
  const cartes = cartesEnPioche()
  for (const c of CARTES) {
    const sauvee = sauve.cartes?.[c.id]
    if (sauvee && estNombre(sauvee.x) && estNombre(sauvee.z) && estNombre(sauvee.rot) && estNombre(sauvee.ordre))
      cartes[c.id] = { x: sauvee.x, z: sauvee.z, rot: sauvee.rot, ordre: sauvee.ordre, recto: Boolean(sauvee.recto) }
  }
  const fragments = fragmentsInitiaux()
  for (const f of FRAGMENTS) {
    const s = sauve.fragments?.[f.id]
    if (s && estNombre(s.x) && estNombre(s.z)) fragments[f.id] = { x: s.x, z: s.z, encoche: ENCOCHES.some((e) => e.id === s.encoche) ? s.encoche : null }
  }
  const ingredients = ingredientsAuMarche()
  const prises = new Set<string>()
  for (const ing of INGREDIENTS) {
    const s = sauve.ingredients?.[ing.id]
    if (!s || !estNombre(s.x) || !estNombre(s.z) || !estNombre(s.rot) || !estNombre(s.ordre)) continue
    const place = typeof s.place === 'string' && EMPLACEMENTS_RITUEL.some((e) => e.id === s.place) && !prises.has(s.place) ? s.place : null
    if (place) prises.add(place)
    ingredients[ing.id] = { x: s.x, z: s.z, rot: s.rot, ordre: s.ordre, place }
  }
  return { figurines, jetons, cartes, fragments, ingredients }
}

function chargerPartie(): Partie {
  const sauve = charger<Partial<Partie>>(CLE_PARTIE, {})
  const partie = { ...partieInitiale(), ...sauve }
  if (!Array.isArray(partie.journal)) partie.journal = []
  if (typeof partie.resolues !== 'object' || partie.resolues === null) partie.resolues = {}
  if (typeof partie.visions !== 'object' || partie.visions === null) partie.visions = {}
  if (typeof partie.notes !== 'object' || partie.notes === null) partie.notes = {}
  if (!Number.isInteger(partie.marees) || partie.marees < 0) partie.marees = 0
  const m = partie.maree
  if (!m || !CASES.some((c) => c.id === m.cible) || !HEROS.some((h) => h.id === m.heros) || typeof m.texte !== 'string' || !estNombre(m.tireA)) partie.maree = null
  const pouvoirs = typeof partie.pouvoirs === 'object' && partie.pouvoirs !== null ? partie.pouvoirs : tousActifs()
  partie.pouvoirs = Object.fromEntries(HEROS.map((h) => [h.id, pouvoirs[h.id] !== false])) as Record<HerosId, boolean>
  while (partie.etape > 1 && !etapeDebloquee(partie.resolues, partie.etape)) partie.etape -= 1
  return partie
}

function ajouter(jetons: Jetons, place: string, delta: number): Jetons {
  const suivant = { ...jetons, [place]: (jetons[place] ?? 0) + delta }
  if (suivant[place] <= 0) delete suivant[place]
  return suivant
}

function entree(p: Partie, texte: string, type: TypeEntree = 'info'): Entree[] {
  const e = { id: `${Date.now()}-${Math.random()}`, chrono: formater(restantDe(p)), texte, type }
  return [e, ...p.journal].slice(0, 80)
}

function nomHeros(id: HerosId) {
  return HEROS.find((h) => h.id === id)!.nom
}

export const CODE_FINAL: Symbole[] = ['engrenage', 'goutte', 'opale', 'lune']

export const useJeu = create<EtatJeu>((set, get) => {
  const terminer = (statut: Statut, motif: string) =>
    set((e) => ({
      restantMs: restantDe(e),
      finA: null,
      statut,
      motif,
      ciblage: null,
      longueVue: null,
      maree: null,
      journal: entree(e, motif, statut === 'victoire' ? 'victoire' : 'defaite'),
    }))

  return {
    ...chargerPieces(),
    ...chargerPartie(),
    vue: 'table',
    demandeVue: 0,
    marques: { ids: [], id: 0 },
    clignote: 0,
    longueVue: null,
    ciblage: null,
    alerte: null,
    mareeAuto: true,
    carteLue: null,
    retourScan: null,
    toucherCarte: (id) =>
      set((e) => {
        if (!e.cartes[id]) return e
        if (e.cartes[id].recto) return { carteLue: id, retourScan: null }
        const cartes = auDessus(e.cartes, id)
        cartes[id] = { ...cartes[id], recto: true }
        return { cartes, carteLue: id, retourScan: null }
      }),
    fermerCarte: () => set({ carteLue: null, retourScan: null }),
    scannerCarte: (id) => {
      const e = get()
      const carte = CARTES.find((c) => c.id === id)
      if (!carte || e.statut !== 'en-cours' || e.etape !== 2 || e.resolues[`${carte.heros}-2`]) return
      if (!carte.vraie) {
        get().erreurCarte()
        set((s) => {
          const cartes = { ...s.cartes, [id]: { ...s.cartes[id], recto: false } }
          return { cartes, retourScan: { id, juste: false } }
        })
        return
      }
      const angle = ILES.find((i) => i.id === carte.heros)!.angle
      set((s) => {
        const cartes = auDessus(s.cartes, id)
        cartes[id] = { ...cartes[id], x: Math.cos(angle) * 7.45, z: Math.sin(angle) * 7.45, rot: Math.PI / 2 - angle, recto: true }
        return { cartes, retourScan: { id, juste: true } }
      })
      get().resoudre(carte.heros, 2)
    },
    ouvrirLongueVue: (heros) => set({ longueVue: heros }),
    signaler: (texte) => set((e) => ({ alerte: { texte, id: (e.alerte?.id ?? 0) + 1 } })),

    resoudre: (heros, etape) =>
      set((e) => {
        const cle = `${heros}-${etape}`
        if (e.resolues[cle]) return e
        const resolues = { ...e.resolues, [cle]: true }
        const recharge = !e.pouvoirs[heros]
        const pouvoirs = { ...e.pouvoirs, [heros]: true }
        let journal = entree(e, `${nomHeros(heros)} a résolu « ${ENIGMES[etape][heros].titre} »${recharge ? ', son pouvoir se recharge' : ''}.`, 'bonus')
        if (!etapeTerminee(resolues, etape) || etape !== e.etape) return { resolues, pouvoirs, journal }
        if (etape >= ETAPES.length) {
          journal = entree({ ...e, journal }, 'Les quatre offrandes sont faites : encastrez les fragments et saisissez le code final.', 'bonus')
          return { resolues, pouvoirs, journal }
        }
        journal = entree({ ...e, journal }, `Toute l'équipe a terminé l'étape ${etape}. Place à l'étape ${etape + 1} : ${ETAPES[etape].titre}.`, 'bonus')
        return { resolues, pouvoirs, journal, etape: etape + 1 }
      }),

    choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),

    deplacerFigurine: (heros, emplacement) => {
      const e = get()
      if (e.figurines[heros] === emplacement) return
      const raison = obstacle(e, heros, emplacement)
      if (raison) {
        get().signaler(raison)
        return
      }
      set((s) => ({
        figurines: { ...s.figurines, [heros]: emplacement },
        journal: entree(s, `${nomHeros(heros)} se rend : ${nomEmplacement(heros, emplacement)}.`),
      }))
    },
    noter: (heros, etape, index) =>
      set((e) => {
        const cle = `${heros}-${etape}-${index}`
        return e.notes[cle] ? e : { notes: { ...e.notes, [cle]: true } }
      }),

    lancerPartie: () =>
      set((e) => {
        if (e.commencee || e.statut !== 'en-cours') return e
        const suivant = { ...e, finA: Date.now() + e.restantMs }
        return {
          commencee: true,
          finA: suivant.finA,
          vue: 'table',
          demandeVue: e.demandeVue + 1,
          cartes: cartesDistribuees(),
          journal: entree(suivant, 'La partie commence : les cartes vérité sont distribuées, le phare luit faiblement.'),
        }
      }),
    demarrer: () =>
      set((e) => {
        if (e.finA || !e.commencee || e.statut !== 'en-cours' || e.restantMs <= 0) return e
        const suivant = { ...e, finA: Date.now() + e.restantMs }
        return { finA: suivant.finA, journal: entree(suivant, 'Reprise.') }
      }),
    pause: () =>
      set((e) => {
        if (!e.finA) return e
        const restantMs = restantDe(e)
        return { restantMs, finA: null, journal: entree({ ...e, restantMs, finA: null }, 'Pause.') }
      }),
    changerDuree: (minutes) =>
      set((e) => {
        if (e.commencee) return e
        const m = Math.min(120, Math.max(5, Math.round(minutes) || DUREE_PAR_DEFAUT))
        return { dureeMin: m, restantMs: m * MINUTE }
      }),
    changerEtape: (etape) => set((e) => (e.etape === etape || !etapeDebloquee(e.resolues, etape) ? e : { etape })),
    nouvellePartie: () =>
      set((e) => ({
        ...piecesInitiales(),
        ...partieInitiale(e.dureeMin),
        ciblage: null,
        longueVue: null,
        alerte: null,
        carteLue: null,
        retourScan: null,
        marques: { ids: [], id: e.marques.id + 1 },
      })),

    erreurCarte: () => {
      const e = get()
      if (e.statut !== 'en-cours') return
      const pose = totalBrume(e.jetons) < JETONS_BRUME
      set((s) => ({
        jetons: pose ? ajouter(s.jetons, BRUME_QUAI.id, 1) : s.jetons,
        clignote: Date.now(),
        marques: { ids: [BRUME_QUAI.id], id: s.marques.id + 1 },
        journal: entree(s, 'Fausse carte vérité scannée : la Brume profite du doute, +1 jeton sur le Quai du Phare.', 'malus'),
      }))
    },

    utiliserPouvoir: (heros) => {
      const e = get()
      if (!e.pouvoirs[heros] || e.statut !== 'en-cours' || !e.commencee) return
      if (POUVOIRS[heros].cible === 'allie' && !HEROS.some((h) => h.id !== heros && indicesCaches(e, h.id).length > 0)) {
        get().signaler("Aucun allié n'a besoin de ta vision pour l'instant : elle sert à observer un lieu de son île caché par la brume.")
        return
      }
      if (POUVOIRS[heros].cible !== 'allie' && ciblesPouvoir(e.jetons, heros).length === 0) {
        get().signaler(`Aucun jeton Brume ne peut être retiré avec « ${POUVOIRS[heros].nom} » pour l'instant.`)
        return
      }
      set({ ciblage: { heros, restant: POUVOIRS[heros].retrait }, longueVue: null })
    },
    retirerAvecPouvoir: (emplacement) => {
      const e = get()
      const c = e.ciblage
      if (!c || !ciblesPouvoir(e.jetons, c.heros).includes(emplacement)) return
      const restant = c.restant - 1
      const jetons = ajouter(e.jetons, emplacement, -1)
      set((s) => ({
        jetons,
        pouvoirs: { ...s.pouvoirs, [c.heros]: false },
        ciblage: restant > 0 && ciblesPouvoir(jetons, c.heros).length > 0 ? { ...c, restant } : null,
        journal: entree(s, `${nomHeros(c.heros)} utilise « ${POUVOIRS[c.heros].nom} » : −1 brume sur ${EMPLACEMENTS[emplacement].nom}.`, 'bonus'),
      }))
    },
    accorderVision: (allie) =>
      set((e) => {
        const c = e.ciblage
        if (!c || POUVOIRS[c.heros].cible !== 'allie' || allie === c.heros) return e
        return {
          visions: { ...e.visions, [`${allie}-${e.etape}`]: true },
          pouvoirs: { ...e.pouvoirs, [c.heros]: false },
          ciblage: null,
          journal: entree(e, `${nomHeros(c.heros)} prête sa vision à ${nomHeros(allie)} : son énigme s'ouvre à travers la brume.`, 'bonus'),
        }
      }),
    terminerPouvoir: () => set({ ciblage: null }),

    saisirCode: (code) => {
      const e = get()
      if (!codeFinalPret(e) || e.statut !== 'en-cours') return false
      if (e.jetons[BRUME_QUAI.id]) {
        get().signaler("Le Quai du Phare doit être entièrement libéré de la brume avant d'allumer le phare.")
        return false
      }
      const bienPlaces = FRAGMENTS.every((f) => e.fragments[f.id].encoche === f.encoche)
      if (!bienPlaces || code.some((s, i) => s !== CODE_FINAL[i])) {
        set({ clignote: Date.now() })
        get().signaler('Le phare vacille : la séquence ne correspond pas aux gravures.')
        return false
      }
      terminer('victoire', "Le Grand Phare s'allume : l'Archipel est sauvé !")
      return true
    },

    verifierFin: () => {
      const e = get()
      if (e.statut === 'en-cours' && e.finA && restantDe(e) <= 0) terminer('defaite', "Le temps est écoulé : la Brume submerge le Quai et l'Archipel reste figé.")
    },
    verifierMaree: () => {
      const e = get()
      if (!e.mareeAuto || e.statut !== 'en-cours' || !e.commencee || !e.finA) return
      const t = ecoule(e)
      if (e.maree) {
        if (t - e.maree.tireA > DELAI_POSE) get().poserMaree(true)
        return
      }
      if (t >= (e.marees + 1) * INTERVALLE_MAREE) get().tirerMaree()
    },
    tirerMaree: (cible, heros) => {
      const e = get()
      if (e.maree || e.statut !== 'en-cours') return
      const tireur = heros ?? ORDRE_MAREE[e.marees % ORDRE_MAREE.length]
      const libres = CASES.filter((c) => !e.jetons[c.id]).map((c) => c.id)
      const choix = cible ?? libres[Math.floor(Math.random() * libres.length)]
      if (totalBrume(e.jetons) >= JETONS_BRUME || !choix) {
        set((s) => ({ marees: s.marees + 1, journal: entree(s, "Marée de l'Ombre : la réserve de brume est vide, l'Ombre reprend son souffle.") }))
        return
      }
      const texte = PHRASES_MAREE[e.marees % PHRASES_MAREE.length]
      set((s) => ({
        marees: s.marees + 1,
        maree: { cible: choix, heros: tireur, texte, tireA: ecoule(s) },
        marques: { ids: [choix], id: s.marques.id + 1 },
        journal: entree(s, `Marée de l'Ombre : ${nomHeros(tireur)} tire une carte. ${texte} ${EMPLACEMENTS[choix].nom}.`, 'malus'),
      }))
    },
    poserMaree: (tardif = false) => {
      const e = get()
      const m = e.maree
      if (!m) return
      let jetons = totalBrume(e.jetons) < JETONS_BRUME ? ajouter(e.jetons, m.cible, 1) : e.jetons
      let journal = entree(e, tardif ? `La brume tombe d'elle-même sur ${EMPLACEMENTS[m.cible].nom}.` : `${nomHeros(m.heros)} pose un jeton Brume sur ${EMPLACEMENTS[m.cible].nom}.`, 'malus')
      if (tardif && totalBrume(jetons) < JETONS_BRUME) {
        jetons = ajouter(jetons, BRUME_QUAI.id, 1)
        journal = entree({ ...e, journal }, "L'Ombre s'impatiente : le jeton n'a pas été posé à temps, +1 brume sur le Quai du Phare.", 'malus')
      }
      const pieges = HEROS.filter((h) => e.figurines[h.id] === m.cible)
      for (const h of pieges) journal = entree({ ...e, journal }, `${h.nom} est pris dans la brume : sa longue-vue se voile et il ne peut plus bouger.`, 'malus')
      set((s) => ({
        jetons,
        journal,
        maree: null,
        clignote: Date.now(),
        marques: { ids: tardif ? [m.cible, BRUME_QUAI.id] : [m.cible], id: s.marques.id + 1 },
      }))
    },
    activerMaree: (actif) => set({ mareeAuto: actif }),
    effacerMarques: (id) => set((e) => (e.marques.id === id ? { marques: { ids: [], id } } : e)),

    deplacerCarte: (id, x, z) =>
      set((e) => {
        const cartes = auDessus(e.cartes, id)
        cartes[id] = { ...cartes[id], ...limiterATable(x, z) }
        return { cartes }
      }),
    retournerCarte: (id) =>
      set((e) => {
        const cartes = auDessus(e.cartes, id)
        cartes[id] = { ...cartes[id], recto: !cartes[id].recto }
        return { cartes }
      }),
    encastrerFragment: (id, encoche) =>
      set((e) => {
        const fragments = { ...e.fragments }
        const occupant = FRAGMENTS.find((f) => f.id !== id && fragments[f.id].encoche === encoche)
        if (occupant) fragments[occupant.id] = { ...e.fragments[id] }
        fragments[id] = { ...fragments[id], encoche }
        const complet = FRAGMENTS.every((f) => fragments[f.id].encoche)
        const dejaComplet = FRAGMENTS.every((f) => e.fragments[f.id].encoche)
        return complet && !dejaComplet ? { fragments, journal: entree(e, 'Les 4 fragments sont emboîtés autour du phare : lisez les gravures.', 'bonus') } : { fragments }
      }),
    deplacerIngredient: (id, x, z, place) =>
      set((e) => {
        const avant = e.ingredients[id]
        const ordre = Math.max(...Object.values(e.ingredients).map((i) => i.ordre)) + 1
        const ingredients = { ...e.ingredients }
        const emplacement = place ? EMPLACEMENTS_RITUEL.find((p) => p.id === place) : null
        if (emplacement) {
          const occupant = Object.entries(e.ingredients).find(([cle, i]) => cle !== id && i.place === emplacement.id)
          if (occupant) ingredients[occupant[0]] = { ...avant, ordre: occupant[1].ordre }
          ingredients[id] = { x: emplacement.x, z: emplacement.z, rot: emplacement.rot, place: emplacement.id, ordre }
        } else ingredients[id] = { ...avant, ...limiterATable(x, z), place: null, ordre }
        return { ingredients }
      }),
    poserFragment: (id, x, z) => set((e) => ({ fragments: { ...e.fragments, [id]: { encoche: null, ...limiterATable(x, z) } } })),
  }
})

useJeu.subscribe((e) => {
  sauver(CLE_PIECES, { figurines: e.figurines, jetons: e.jetons, cartes: e.cartes, fragments: e.fragments, ingredients: e.ingredients })
  sauver(CLE_PARTIE, {
    commencee: e.commencee,
    dureeMin: e.dureeMin,
    restantMs: e.restantMs,
    finA: e.finA,
    etape: e.etape,
    statut: e.statut,
    motif: e.motif,
    journal: e.journal,
    resolues: e.resolues,
    pouvoirs: e.pouvoirs,
    visions: e.visions,
    notes: e.notes,
    marees: e.marees,
    maree: e.maree,
  })
})

export function lumiereDuPhare(resolues: number, statut: Statut) {
  if (statut === 'victoire') return 1.6
  if (statut === 'defaite') return 0
  return 0.25 + 0.75 * (resolues / 16)
}
