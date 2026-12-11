import { create } from 'zustand'
import { CARTES, CARTES_OMBRE, DUREE_PAR_DEFAUT, ETAPES, HEROS, INGREDIENTS, JETONS_BRUME, LETTRES_ETAPES, LIEUX, MOT_SECRET, destinataireCarte, type HerosId, type IdCarteOmbre, type Lieu, type TypeCarteOmbre } from './data'
import { CASES, EMPLACEMENTS, EMPLACEMENTS_RITUEL, PIOCHE, limiterATable, placeAuMarche, placeDansZone, placeGuerie } from './plateau'
import { INDICES } from './longuevue/contenu'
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

export interface EtatIngredient {
  x: number
  z: number
  rot: number
  place: string | null
  ordre: number
}

export type Cartes = Record<string, EtatCarte>
export type Ingredients = Record<string, EtatIngredient>

export interface Deplacement {
  de: string
  vers: string | null
}

export interface Tirage {
  etape: number
  heros: HerosId
  source: 'de' | 'erreur'
  valeur: number | null
  carte: IdCarteOmbre | null
  cibles: string[]
  derive: Deplacement[]
  releve: string | null
}

export interface Effets {
  bouclier: HerosId | null
  ponts: string[]
  effondre: string | null
  boussole: { heros: HerosId; etape: number; texte: string } | null
  savoir: HerosId | null
  presage: HerosId | null
  illusion: { heros: HerosId; lieu: string | null } | null
}

interface Pieces {
  figurines: Figurines
  jetons: Jetons
  cartes: Cartes
  ingredients: Ingredients
}

interface Partie {
  commencee: boolean
  miseEnPlace: boolean
  dureeMin: number
  restantMs: number
  finA: number | null
  etape: number
  statut: Statut
  motif: string | null
  journal: Entree[]
  resolues: Record<string, boolean>
  lettres: Record<string, boolean>
  notes: Record<string, boolean>
  tirage: Tirage | null
  tirages: number
  effets: Effets
}

interface EtatJeu extends Pieces, Partie {
  vue: Vue
  demandeVue: number
  marques: { ids: string[]; id: number }
  clignote: number
  longueVue: HerosId | null
  alerte: { texte: string; id: number } | null
  carteLue: string | null
  retourScan: { id: string; juste: boolean } | null
  toucherCarte: (id: string) => void
  fermerCarte: () => void
  scannerCarte: (id: string) => void
  ouvrirLongueVue: (heros: HerosId | null) => void
  resoudre: (heros: HerosId, etape: number, reussi?: boolean) => void
  choisirVue: (vue: Vue) => void
  deplacerFigurine: (heros: HerosId, emplacement: string) => void
  noter: (heros: HerosId, etape: number, index: number) => void
  lancerPartie: () => void
  validerMiseEnPlace: () => void
  demarrer: () => void
  pause: () => void
  changerDuree: (minutes: number) => void
  nouvellePartie: () => void
  lancerDe: (valeur: number) => void
  terminerTirage: (choix?: string[]) => void
  saisirMot: (mot: string) => boolean
  verifierFin: () => void
  effacerMarques: (id: number) => void
  signaler: (texte: string) => void
  deplacerCarte: (id: string, x: number, z: number) => void
  retournerCarte: (id: string) => void
  deplacerIngredient: (id: string, x: number, z: number, place: string | null) => void
}

const CLE_PIECES = 'archipel-plateau-v5'
const CLE_PARTIE = 'archipel-partie-v5'

export const CHEMIN: Lieu[] = ['1', '2', '3', 'pont']
export const ETAPE_FINALE = ETAPES.length + 1
export const BONUS_TEMPS = 2 * MINUTE

export function rangDe(heros: HerosId, emplacement: string) {
  const i = CHEMIN.findIndex((c) => `${heros}-${c}` === emplacement)
  return i < 0 ? -1 : i + 1
}

export function lieuDe(heros: HerosId, emplacement: string): Lieu | null {
  const rang = rangDe(heros, emplacement)
  return rang > 0 ? CHEMIN[rang - 1] : null
}

export function nomEmplacement(heros: HerosId, emplacement: string) {
  const lieu = lieuDe(heros, emplacement)
  return lieu ? LIEUX[heros][lieu] : emplacement
}

export function nomHeros(id: HerosId) {
  return HEROS.find((h) => h.id === id)!.nom
}

export function carteOmbre(id: IdCarteOmbre) {
  return CARTES_OMBRE.find((c) => c.id === id)!
}

export function lieuxUtiles(etape: number) {
  const utiles = new Set<string>()
  const indices = INDICES[etape]
  if (!indices) return utiles
  for (const h of HEROS) for (const indice of indices[h.id]) utiles.add(`${h.id}-${indice.lieu}`)
  return utiles
}

function hasard<T>(liste: T[]): T | undefined {
  return liste[Math.floor(Math.random() * liste.length)]
}

function melanger<T>(liste: T[]) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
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

function ingredientsAuMarche(): Ingredients {
  return Object.fromEntries(melanger(INGREDIENTS).map((ing, i) => [ing.id, { ...placeAuMarche(i), place: null, ordre: i }]))
}

function figurinesDepart(): Figurines {
  return Object.fromEntries(HEROS.map((h) => [h.id, `${h.id}-1`])) as Figurines
}

function brumeDepart(): Jetons {
  const utiles = lieuxUtiles(1)
  const jetons: Jetons = {}
  for (const h of HEROS) {
    const choix = hasard((['2', '3', 'pont'] as Lieu[]).map((l) => `${h.id}-${l}`).filter((id) => !utiles.has(id)))
    if (choix) jetons[choix] = 1
  }
  return jetons
}

function piecesInitiales(): Pieces {
  return {
    figurines: figurinesDepart(),
    jetons: {},
    cartes: cartesEnPioche(),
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

function effetsVides(): Effets {
  return { bouclier: null, ponts: [], effondre: null, boussole: null, savoir: null, presage: null, illusion: null }
}

function partieInitiale(dureeMin = DUREE_PAR_DEFAUT): Partie {
  return {
    commencee: false,
    miseEnPlace: false,
    dureeMin,
    restantMs: dureeMin * MINUTE,
    finA: null,
    etape: 1,
    statut: 'en-cours',
    motif: null,
    journal: [],
    resolues: {},
    lettres: {},
    notes: {},
    tirage: null,
    tirages: 0,
    effets: effetsVides(),
  }
}

export function totalBrume(jetons: Jetons) {
  return Object.values(jetons).reduce((somme, n) => somme + n, 0)
}

export function etapeTerminee(resolues: Record<string, boolean>, etape: number) {
  return HEROS.every((h) => resolues[`${h.id}-${etape}`])
}

export function herosEnAttente(resolues: Record<string, boolean>, etape: number) {
  return HEROS.filter((h) => !resolues[`${h.id}-${etape}`])
}

export function lettresConnues(lettres: Record<string, boolean>) {
  return LETTRES_ETAPES.map((l, i) => (HEROS.some((h) => lettres[`${h.id}-${i + 1}`]) ? l : null))
}

export function obstacle(e: Pick<EtatJeu, 'figurines' | 'jetons'>, heros: HerosId, cible: string) {
  if (rangDe(heros, cible) < 0) return `${nomHeros(heros)} ne peut se déplacer que sur son île.`
  if (cible === e.figurines[heros]) return null
  if (e.jetons[cible]) return `${nomEmplacement(heros, cible)} est dans la brume : impossible d'y aller.`
  return null
}

function chargerPieces(): Pieces {
  const initiales = piecesInitiales()
  const sauve = charger<Partial<Pieces>>(CLE_PIECES, {})
  const figurines = { ...initiales.figurines }
  for (const h of HEROS) {
    const place = sauve.figurines?.[h.id]
    if (place && rangDe(h.id, place) > 0) figurines[h.id] = place
  }
  const jetons: Jetons = {}
  for (const [place, n] of Object.entries(sauve.jetons ?? {})) {
    if (EMPLACEMENTS[place] && Number.isInteger(n) && n > 0) jetons[place] = n
  }
  const cartes = cartesEnPioche()
  for (const c of CARTES) {
    const s = sauve.cartes?.[c.id]
    if (s && estNombre(s.x) && estNombre(s.z) && estNombre(s.rot) && estNombre(s.ordre)) cartes[c.id] = { x: s.x, z: s.z, rot: s.rot, ordre: s.ordre, recto: Boolean(s.recto) }
  }
  const ingredients = initiales.ingredients
  const prises = new Set<string>()
  for (const ing of INGREDIENTS) {
    const s = sauve.ingredients?.[ing.id]
    if (!s || !estNombre(s.x) || !estNombre(s.z) || !estNombre(s.rot) || !estNombre(s.ordre)) continue
    const place = typeof s.place === 'string' && EMPLACEMENTS_RITUEL.some((e) => e.id === s.place) && !prises.has(s.place) ? s.place : null
    if (place) prises.add(place)
    ingredients[ing.id] = { x: s.x, z: s.z, rot: s.rot, ordre: s.ordre, place }
  }
  return { figurines, jetons: totalBrume(jetons) > JETONS_BRUME ? {} : jetons, cartes, ingredients }
}

function objet(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function chargerPartie(): Partie {
  const sauve = charger<Partial<Partie>>(CLE_PARTIE, {})
  const partie = { ...partieInitiale(), ...sauve }
  if (!Array.isArray(partie.journal)) partie.journal = []
  if (!objet(partie.resolues)) partie.resolues = {}
  if (!objet(partie.lettres)) partie.lettres = {}
  if (!objet(partie.notes)) partie.notes = {}
  if (!Number.isInteger(partie.tirages) || partie.tirages < 0) partie.tirages = 0
  partie.effets = { ...effetsVides(), ...(objet(partie.effets) ? partie.effets : {}) }
  if (!Array.isArray(partie.effets.ponts)) partie.effets.ponts = []
  const t = partie.tirage
  if (t && (!objet(t) || !HEROS.some((h) => h.id === t.heros) || !Array.isArray(t.cibles) || !Array.isArray(t.derive))) partie.tirage = null
  if (!Number.isInteger(partie.etape) || partie.etape < 1 || partie.etape > ETAPE_FINALE) partie.etape = 1
  while (partie.etape > 1 && !etapeTerminee(partie.resolues, partie.etape - 1)) partie.etape -= 1
  return partie
}

function ajouter(jetons: Jetons, place: string, delta: number): Jetons {
  const suivant = { ...jetons, [place]: (jetons[place] ?? 0) + delta }
  if (suivant[place] <= 0) delete suivant[place]
  return suivant
}

function entree(p: Pick<Partie, 'journal' | 'finA' | 'restantMs'>, texte: string, type: TypeEntree = 'info'): Entree[] {
  const e = { id: `${Date.now()}-${Math.random()}`, chrono: formater(restantDe(p)), texte, type }
  return [e, ...p.journal].slice(0, 80)
}

function nomLieu(id: string) {
  return EMPLACEMENTS[id]?.nom ?? id
}

type VueTirage = Pick<EtatJeu, 'jetons' | 'figurines' | 'effets' | 'resolues'>

function lieuxPourBrume(e: VueTirage, etape: number, seulementPonts = false) {
  const utiles = lieuxUtiles(etape)
  const occupes = new Set(Object.values(e.figurines))
  return CASES.filter((c) => {
    if (e.jetons[c.id] || utiles.has(c.id) || occupes.has(c.id)) return false
    if (e.effets.bouclier === c.ile) return false
    if (e.effets.ponts.includes(c.id)) return false
    return !seulementPonts || c.id.endsWith('-pont')
  }).map((c) => c.id)
}

function indicesPour(heros: HerosId, etape: number) {
  const indices = INDICES[etape]
  if (!indices) return []
  return HEROS.flatMap((h) => indices[h.id].map((indice, index) => ({ ile: h.id, indice, index }))).filter((x) => x.indice.pour === heros)
}

function cartePossible(e: VueTirage, id: IdCarteOmbre, lanceur: HerosId, etape: number) {
  const avantCartes = etape <= 2 && !e.resolues[`${lanceur}-2`]
  switch (id) {
    case 'cristal':
      return totalBrume(e.jetons) > 0
    case 'boussole':
      return indicesPour(lanceur, etape).length > 0
    case 'savoir':
    case 'presage':
      return avantCartes
    case 'envahissante':
      return totalBrume(e.jetons) < JETONS_BRUME && lieuxPourBrume(e, etape).length > 0
    case 'effondre':
      return totalBrume(e.jetons) < JETONS_BRUME && lieuxPourBrume(e, etape, true).length > 0
    case 'illusion':
      return Boolean(INDICES[etape]?.[lanceur].length)
    default:
      return true
  }
}

function piocher(e: VueTirage, type: TypeCarteOmbre, lanceur: HerosId, etape: number) {
  const possibles = CARTES_OMBRE.filter((c) => c.type === type && cartePossible(e, c.id, lanceur, etape))
  const carte = hasard(possibles) ?? CARTES_OMBRE.find((c) => c.type === type && (c.id === 'sablier' || c.id === 'temps'))!
  let cibles: string[] = []
  if (carte.id === 'envahissante') cibles = melanger(lieuxPourBrume(e, etape)).slice(0, Math.min(2, JETONS_BRUME - totalBrume(e.jetons)))
  if (carte.id === 'effondre') cibles = melanger(lieuxPourBrume(e, etape, true)).slice(0, 1)
  return { carte: carte.id, cibles }
}

function deriverBrume(jetons: Jetons, figurines: Figurines, etape: number) {
  const utiles = lieuxUtiles(etape)
  const occupes = new Set(Object.values(figurines))
  let suivant = { ...jetons }
  const derive: Deplacement[] = []
  for (const [place, n] of Object.entries(jetons)) {
    if (!utiles.has(place)) continue
    const ile = EMPLACEMENTS[place].ile
    for (let i = 0; i < n; i++) {
      const libres = CHEMIN.map((l) => `${ile}-${l}`).filter((id) => id !== place && !utiles.has(id) && !occupes.has(id) && !suivant[id])
      const vers = hasard(libres) ?? null
      suivant = ajouter(suivant, place, -1)
      if (vers) suivant = ajouter(suivant, vers, 1)
      derive.push({ de: place, vers })
    }
  }
  return { jetons: suivant, derive }
}

function preparerTirage(e: Pick<EtatJeu, 'jetons' | 'figurines' | 'effets' | 'tirages'>, etape: number) {
  let jetons = e.jetons
  let releve: string | null = null
  if (e.effets.effondre && jetons[e.effets.effondre]) {
    releve = e.effets.effondre
    jetons = ajouter(jetons, releve, -1)
  }
  const derivee = deriverBrume(jetons, e.figurines, etape)
  const tirage: Tirage = {
    etape,
    heros: HEROS[e.tirages % HEROS.length].id,
    source: 'de',
    valeur: null,
    carte: null,
    cibles: [],
    derive: derivee.derive,
    releve,
  }
  const marques = [...derivee.derive.map((d) => d.vers ?? d.de), ...(releve ? [releve] : [])]
  return { jetons: derivee.jetons, tirage, tirages: e.tirages + 1, effets: { ...e.effets, effondre: null }, marques }
}

export const useJeu = create<EtatJeu>((set, get) => {
  const terminer = (statut: Statut, motif: string) =>
    set((e) => ({
      restantMs: restantDe(e),
      finA: null,
      statut,
      motif,
      longueVue: null,
      tirage: null,
      journal: entree(e, motif, statut === 'victoire' ? 'victoire' : 'defaite'),
    }))

  const ouvrirTirage = (etape: number) =>
    set((e) => {
      const p = preparerTirage(e, etape)
      return {
        jetons: p.jetons,
        tirage: p.tirage,
        tirages: p.tirages,
        effets: p.effets,
        longueVue: null,
        carteLue: null,
        marques: { ids: p.marques, id: e.marques.id + 1 },
        journal: entree(e, `Avant l'étape ${etape}, ${nomHeros(p.tirage.heros)} lance le dé.`),
      }
    })

  return {
    ...chargerPieces(),
    ...chargerPartie(),
    vue: 'table',
    demandeVue: 0,
    marques: { ids: [], id: 0 },
    clignote: 0,
    longueVue: null,
    alerte: null,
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
      if (!carte || e.statut !== 'en-cours' || e.etape !== 2 || e.resolues[`${carte.heros}-2`] || e.tirage) return
      if (!carte.vraie) {
        set((s) => {
          const tirage: Tirage = { etape: 2, heros: carte.heros, source: 'erreur', valeur: null, derive: [], releve: null, ...piocher(s, 'malus', carte.heros, 2) }
          return {
            cartes: { ...s.cartes, [id]: { ...s.cartes[id], recto: false } },
            retourScan: { id, juste: false },
            tirage,
            clignote: Date.now(),
            journal: entree(s, `${nomHeros(carte.heros)} scanne une fausse carte vérité : l'Ombre frappe.`, 'malus'),
          }
        })
        return
      }
      set((s) => {
        const cartes = auDessus(s.cartes, id)
        cartes[id] = { ...cartes[id], ...placeGuerie(carte.heros), recto: true }
        return { cartes, retourScan: { id, juste: true } }
      })
      get().resoudre(carte.heros, 2)
    },
    ouvrirLongueVue: (heros) => set({ longueVue: heros }),
    signaler: (texte) => set((e) => ({ alerte: { texte, id: (e.alerte?.id ?? 0) + 1 } })),

    resoudre: (heros, etape, reussi = true) => {
      const e = get()
      const cle = `${heros}-${etape}`
      if (e.resolues[cle] || e.statut !== 'en-cours' || etape !== e.etape) return
      const resolues = { ...e.resolues, [cle]: true }
      const lettres = { ...e.lettres, [cle]: reussi }
      const texte = reussi ? `${nomHeros(heros)} réussit son énigme de l'étape ${etape} et reçoit une lettre.` : `${nomHeros(heros)} échoue à l'étape ${etape} : pas de lettre pour lui.`
      let journal = entree(e, texte, reussi ? 'bonus' : 'malus')
      if (!etapeTerminee(resolues, etape)) return set({ resolues, lettres, journal })
      if (etape >= ETAPES.length) {
        journal = entree({ ...e, journal }, 'Toutes les énigmes sont faites : formez le mot secret avec les cartes lettres.', 'bonus')
        return set({ resolues, lettres, journal, etape: ETAPE_FINALE })
      }
      journal = entree({ ...e, journal }, `Toute l'équipe a terminé l'étape ${etape}. Place à l'étape ${etape + 1} : ${ETAPES[etape].titre}.`, 'bonus')
      set({ resolues, lettres, journal, etape: etape + 1 })
      ouvrirTirage(etape + 1)
    },

    choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),

    deplacerFigurine: (heros, emplacement) => {
      const e = get()
      if (e.figurines[heros] === emplacement) return
      const raison = obstacle(e, heros, emplacement)
      if (raison) {
        get().signaler(raison)
        return
      }
      set((s) => {
        const illusion = s.effets.illusion
        let effets = s.effets
        if (illusion?.heros === heros) effets = { ...s.effets, illusion: illusion.lieu ? null : { heros, lieu: emplacement } }
        return {
          figurines: { ...s.figurines, [heros]: emplacement },
          effets,
          journal: entree(s, `${nomHeros(heros)} se rend : ${nomEmplacement(heros, emplacement)}.`),
        }
      })
    },
    noter: (heros, etape, index) =>
      set((e) => {
        const cle = `${heros}-${etape}-${index}`
        return e.notes[cle] ? e : { notes: { ...e.notes, [cle]: true } }
      }),

    lancerPartie: () =>
      set((e) => {
        if (e.commencee || e.statut !== 'en-cours') return e
        return {
          commencee: true,
          miseEnPlace: true,
          finA: null,
          vue: 'table',
          demandeVue: e.demandeVue + 1,
          figurines: figurinesDepart(),
          jetons: brumeDepart(),
          cartes: cartesDistribuees(),
          journal: entree(e, 'Mise en place : les cartes vérité sont distribuées, la brume se pose sur quatre lieux.'),
        }
      }),
    validerMiseEnPlace: () => {
      const e = get()
      if (!e.miseEnPlace || e.statut !== 'en-cours') return
      set((s) => {
        const finA = Date.now() + s.restantMs
        return { miseEnPlace: false, finA, journal: entree({ ...s, finA }, 'La partie commence : le chronomètre tourne.') }
      })
      ouvrirTirage(1)
    },
    demarrer: () =>
      set((e) => {
        if (e.finA || !e.commencee || e.miseEnPlace || e.statut !== 'en-cours' || e.restantMs <= 0) return e
        const finA = Date.now() + e.restantMs
        return { finA, journal: entree({ ...e, finA }, 'Reprise.') }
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
    nouvellePartie: () =>
      set((e) => ({
        ...piecesInitiales(),
        ...partieInitiale(e.dureeMin),
        longueVue: null,
        alerte: null,
        carteLue: null,
        retourScan: null,
        marques: { ids: [], id: e.marques.id + 1 },
      })),

    lancerDe: (valeur) =>
      set((e) => {
        const t = e.tirage
        if (!t || t.carte || !Number.isInteger(valeur) || valeur < 1 || valeur > 6) return e
        const type: TypeCarteOmbre = valeur % 2 === 0 ? 'bonus' : 'malus'
        const tirage = { ...t, valeur, ...piocher(e, type, t.heros, t.etape) }
        const carte = carteOmbre(tirage.carte)
        return {
          tirage,
          marques: { ids: tirage.cibles, id: e.marques.id + 1 },
          journal: entree(e, `${nomHeros(t.heros)} fait ${valeur} : ${type === 'bonus' ? 'bonus' : 'malus'}, « ${carte.nom} ».`, type),
        }
      }),

    terminerTirage: (choix = []) => {
      const e = get()
      const t = e.tirage
      if (!t || !t.carte) return
      let { jetons, finA, restantMs, figurines } = e
      let effets = { ...e.effets }
      const marques: string[] = []
      let texte = carteOmbre(t.carte).nom
      switch (t.carte) {
        case 'sablier':
          if (finA) finA += BONUS_TEMPS
          else restantMs += BONUS_TEMPS
          break
        case 'temps':
          if (finA) finA = Math.max(Date.now(), finA - BONUS_TEMPS)
          else restantMs = Math.max(0, restantMs - BONUS_TEMPS)
          break
        case 'cristal':
          for (const id of choix.slice(0, 2)) {
            if (jetons[id]) {
              jetons = ajouter(jetons, id, -1)
              marques.push(id)
            }
          }
          texte += ` : brume retirée de ${choix.map(nomLieu).join(' et ') || 'aucun lieu'}`
          break
        case 'boussole': {
          const cible = indicesPour(t.heros, t.etape).find((x) => !e.notes[`${x.ile}-${t.etape}-${x.index}`]) ?? indicesPour(t.heros, t.etape)[0]
          if (cible) effets.boussole = { heros: t.heros, etape: t.etape, texte: `Un indice pour toi t'attend chez ${nomHeros(cible.ile)}, ${LIEUX[cible.ile][cible.indice.lieu]}.` }
          break
        }
        case 'bouclier':
          if (HEROS.some((h) => h.id === choix[0])) effets.bouclier = choix[0] as HerosId
          break
        case 'savoir':
          effets.savoir = t.heros
          break
        case 'pont': {
          const pont = choix[0]
          if (pont && EMPLACEMENTS[pont] && pont.endsWith('-pont')) {
            if (jetons[pont]) {
              jetons = ajouter(jetons, pont, -jetons[pont])
              marques.push(pont)
            }
            if (effets.effondre === pont) effets.effondre = null
            effets.ponts = [...effets.ponts, pont]
          }
          break
        }
        case 'envahissante':
          for (const id of t.cibles) {
            if (totalBrume(jetons) < JETONS_BRUME) jetons = ajouter(jetons, id, 1)
            marques.push(id)
          }
          effets.bouclier = null
          break
        case 'effondre':
          if (t.cibles[0] && totalBrume(jetons) < JETONS_BRUME) {
            jetons = ajouter(jetons, t.cibles[0], 1)
            effets.effondre = t.cibles[0]
            marques.push(t.cibles[0])
          }
          effets.bouclier = null
          break
        case 'presage':
          effets.presage = t.heros
          break
        case 'tempete':
          figurines = { ...figurines }
          for (const h of HEROS) {
            const rang = rangDe(h.id, figurines[h.id])
            const cible = rang > 1 ? `${h.id}-${CHEMIN[rang - 2]}` : null
            if (cible && !jetons[cible]) figurines[h.id] = cible
          }
          break
        case 'illusion':
          effets.illusion = { heros: t.heros, lieu: null }
          break
      }
      set((s) => ({
        jetons,
        finA,
        restantMs,
        figurines,
        effets,
        tirage: null,
        retourScan: s.retourScan && !s.retourScan.juste ? null : s.retourScan,
        clignote: carteOmbre(t.carte!).type === 'malus' ? Date.now() : s.clignote,
        marques: { ids: marques, id: s.marques.id + 1 },
        journal: entree({ ...s, finA, restantMs }, `${texte}.`, carteOmbre(t.carte!).type),
      }))
      get().verifierFin()
    },

    saisirMot: (mot) => {
      const e = get()
      if (e.etape !== ETAPE_FINALE || e.statut !== 'en-cours') return false
      const propre = mot.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z]/gi, '').toUpperCase()
      if (propre !== MOT_SECRET) {
        set({ clignote: Date.now() })
        get().signaler('Le phare vacille : ce n’est pas le mot secret.')
        return false
      }
      terminer('victoire', "Le Grand Phare s'allume : l'Archipel est sauvé !")
      return true
    },

    verifierFin: () => {
      const e = get()
      if (e.statut === 'en-cours' && e.finA && restantDe(e) <= 0) terminer('defaite', "Le temps est écoulé : la Brume submerge l'Archipel.")
    },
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
  }
})

useJeu.subscribe((e) => {
  sauver(CLE_PIECES, { figurines: e.figurines, jetons: e.jetons, cartes: e.cartes, ingredients: e.ingredients })
  sauver(CLE_PARTIE, {
    commencee: e.commencee,
    miseEnPlace: e.miseEnPlace,
    dureeMin: e.dureeMin,
    restantMs: e.restantMs,
    finA: e.finA,
    etape: e.etape,
    statut: e.statut,
    motif: e.motif,
    journal: e.journal,
    resolues: e.resolues,
    lettres: e.lettres,
    notes: e.notes,
    tirage: e.tirage,
    tirages: e.tirages,
    effets: e.effets,
  })
})

export function lumiereDuPhare(resolues: number, statut: Statut) {
  if (statut === 'victoire') return 1.6
  if (statut === 'defaite') return 0
  return 0.25 + 0.75 * (resolues / (HEROS.length * ETAPES.length))
}
