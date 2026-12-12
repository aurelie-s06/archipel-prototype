import { create } from 'zustand'
import { CARTES, CARTES_OMBRE, DUREE_PAR_DEFAUT, ETAPES, HEROS, INGREDIENTS, JETONS_BRUME, LIEU_ETAPE, LIEUX, MOT_SECRET, destinataireCarte, lettreDe, type HerosId, type IdCarteOmbre, type Lieu, type TypeCarteOmbre } from './data'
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
  releve: string[]
  file: HerosId[]
}

export interface Effets {
  boucliers: HerosId[]
  ponts: string[]
  effondres: string[]
  boussole: Partial<Record<HerosId, { etape: number; texte: string }>>
  savoir: HerosId[]
  presage: HerosId[]
  illusion: Partial<Record<HerosId, string | null>>
  cartes: Partial<Record<HerosId, IdCarteOmbre>>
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
  scannerCarte: (id: string, impose?: IdCarteOmbre) => void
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
  lancerDe: (valeur: number, impose?: IdCarteOmbre) => void
  terminerTirage: () => void
  saisirMot: (mot: string) => boolean
  verifierFin: () => void
  effacerMarques: (id: number) => void
  signaler: (texte: string) => void
  deplacerCarte: (id: string, x: number, z: number) => void
  retournerCarte: (id: string) => void
  deplacerIngredient: (id: string, x: number, z: number, place: string | null) => void
}

const CLE_PIECES = 'archipel-plateau-v6'
const CLE_PARTIE = 'archipel-partie-v6'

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
  for (const h of HEROS) {
    if (LIEU_ETAPE[etape]) utiles.add(`${h.id}-${LIEU_ETAPE[etape]}`)
    for (const indice of indices?.[h.id] ?? []) utiles.add(`${h.id}-${indice.lieu}`)
  }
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
  return { boucliers: [], ponts: [], effondres: [], boussole: {}, savoir: [], presage: [], illusion: {}, cartes: {} }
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
  return HEROS.flatMap((h) => ETAPES.flatMap((_, i) => (lettres[`${h.id}-${i + 1}`] ? [lettreDe(h.id, i + 1)] : [])))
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
  const vides = effetsVides()
  const effets: Record<string, unknown> = objet(partie.effets) ? partie.effets : {}
  partie.effets = Object.fromEntries(
    Object.entries(vides).map(([cle, defaut]) => [cle, Array.isArray(defaut) === Array.isArray(effets[cle]) && (Array.isArray(defaut) || objet(effets[cle])) ? effets[cle] : defaut]),
  ) as unknown as Effets
  const t = partie.tirage
  if (t && (!objet(t) || !HEROS.some((h) => h.id === t.heros) || !Array.isArray(t.cibles) || !Array.isArray(t.derive) || !Array.isArray(t.releve) || !Array.isArray(t.file))) partie.tirage = null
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

type VueTirage = Pick<EtatJeu, 'jetons' | 'figurines' | 'effets' | 'resolues'>

function lieuxPourBrume(e: VueTirage, etape: number, ile: HerosId, seulementPonts = false) {
  const utiles = lieuxUtiles(etape)
  const occupes = new Set(Object.values(e.figurines))
  return CASES.filter((c) => {
    if (c.ile !== ile || e.jetons[c.id] || utiles.has(c.id) || occupes.has(c.id)) return false
    if (e.effets.ponts.includes(c.id)) return false
    return !seulementPonts || c.id.endsWith('-pont')
  }).map((c) => c.id)
}

function brumeDeLIle(jetons: Jetons, ile: HerosId) {
  return Object.keys(jetons).filter((id) => EMPLACEMENTS[id]?.ile === ile)
}

function lieuPrecedent(e: Pick<EtatJeu, 'figurines' | 'jetons'>, heros: HerosId) {
  const rang = rangDe(heros, e.figurines[heros])
  const cible = rang > 1 ? `${heros}-${CHEMIN[rang - 2]}` : null
  return cible && !e.jetons[cible] ? cible : null
}

export function ordreDes(etape: number) {
  return HEROS.map((_, i) => HEROS[(i + etape - 1) % HEROS.length].id)
}

function indicesPour(heros: HerosId, etape: number) {
  const indices = INDICES[etape]
  if (!indices) return []
  return HEROS.flatMap((h) => indices[h.id].map((indice, index) => ({ ile: h.id, indice, index }))).filter((x) => x.indice.pour === heros)
}

function cartePossible(e: VueTirage, id: IdCarteOmbre, lanceur: HerosId, etape: number) {
  const avantCartes = etape <= 2 && !e.resolues[`${lanceur}-2`]
  const protege = e.effets.boucliers.includes(lanceur)
  switch (id) {
    case 'cristal':
      return brumeDeLIle(e.jetons, lanceur).length > 0
    case 'boussole':
      return indicesPour(lanceur, etape).length > 0 && e.effets.boussole[lanceur]?.etape !== etape
    case 'bouclier':
      return !protege
    case 'pont':
      return !e.effets.ponts.includes(`${lanceur}-pont`)
    case 'savoir':
      return avantCartes && !e.effets.savoir.includes(lanceur)
    case 'presage':
      return avantCartes && !e.effets.presage.includes(lanceur)
    case 'envahissante':
      return protege || (totalBrume(e.jetons) < JETONS_BRUME && lieuxPourBrume(e, etape, lanceur).length > 0)
    case 'effondre':
      return protege || (totalBrume(e.jetons) < JETONS_BRUME && lieuxPourBrume(e, etape, lanceur, true).length > 0)
    case 'tempete':
      return Boolean(lieuPrecedent(e, lanceur))
    case 'illusion':
      return Boolean(INDICES[etape]?.[lanceur].length) && !(lanceur in e.effets.illusion)
    default:
      return true
  }
}

function piocher(e: VueTirage, type: TypeCarteOmbre, lanceur: HerosId, etape: number, impose?: IdCarteOmbre) {
  const possibles = CARTES_OMBRE.filter((c) => c.type === type && cartePossible(e, c.id, lanceur, etape))
  const carte = possibles.find((c) => c.id === impose) ?? hasard(possibles) ?? CARTES_OMBRE.find((c) => c.type === type && (c.id === 'sablier' || c.id === 'temps'))!
  let cibles: string[] = []
  const protege = e.effets.boucliers.includes(lanceur)
  if (carte.id === 'envahissante' && !protege) cibles = melanger(lieuxPourBrume(e, etape, lanceur)).slice(0, Math.min(2, JETONS_BRUME - totalBrume(e.jetons)))
  if (carte.id === 'effondre' && !protege) cibles = melanger(lieuxPourBrume(e, etape, lanceur, true)).slice(0, 1)
  if (carte.id === 'cristal') cibles = brumeDeLIle(e.jetons, lanceur).slice(0, 2)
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

function tirageDe(etape: number, file: HerosId[]): Tirage {
  return { etape, heros: file[0], file: file.slice(1), source: 'de', valeur: null, carte: null, cibles: [], derive: [], releve: [] }
}

function preparerTirage(e: Pick<EtatJeu, 'jetons' | 'figurines' | 'effets'>, etape: number) {
  let jetons = e.jetons
  const releve = e.effets.effondres.filter((id) => jetons[id])
  for (const id of releve) jetons = ajouter(jetons, id, -1)
  const derivee = deriverBrume(jetons, e.figurines, etape)
  const tirage: Tirage = { ...tirageDe(etape, ordreDes(etape)), derive: derivee.derive, releve }
  const marques = [...derivee.derive.map((d) => d.vers ?? d.de), ...releve]
  return { jetons: derivee.jetons, tirage, effets: { ...e.effets, effondres: [], cartes: {} }, marques }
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
        effets: p.effets,
        marques: { ids: p.marques, id: e.marques.id + 1 },
        journal: entree(e, `Avant l'étape ${etape}, chaque joueur lance le dé pour sa longue-vue.`),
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
    scannerCarte: (id, impose) => {
      const e = get()
      const carte = CARTES.find((c) => c.id === id)
      if (!carte || e.statut !== 'en-cours' || e.etape !== 2 || e.resolues[`${carte.heros}-2`] || e.tirage) return
      if (!carte.vraie) {
        set((s) => {
          const tirage: Tirage = { etape: 2, heros: carte.heros, source: 'erreur', valeur: null, derive: [], releve: [], file: [], ...piocher(s, 'malus', carte.heros, 2, impose) }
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
      const texte = reussi ? `${nomHeros(heros)} réussit son énigme de l'étape ${etape} et reçoit la lettre ${lettreDe(heros, etape)}.` : `${nomHeros(heros)} échoue à l'étape ${etape} : sa lettre reste cachée.`
      let journal = entree(e, texte, reussi ? 'bonus' : 'malus')
      if (!etapeTerminee(resolues, etape)) return set({ resolues, lettres, journal })
      if (etape >= ETAPES.length) {
        journal = entree({ ...e, journal }, 'Toutes les énigmes sont faites : formez le mot secret avec les 12 cartes lettres.', 'bonus')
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
        let effets = s.effets
        if (s.effets.illusion[heros] && s.effets.illusion[heros] === s.figurines[heros]) {
          const illusion = { ...s.effets.illusion }
          delete illusion[heros]
          effets = { ...s.effets, illusion }
        }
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

    lancerDe: (valeur, impose) =>
      set((e) => {
        const t = e.tirage
        if (!t || t.carte || !Number.isInteger(valeur) || valeur < 1 || valeur > 6) return e
        const type: TypeCarteOmbre = valeur % 2 === 0 ? 'bonus' : 'malus'
        const tirage = { ...t, valeur, ...piocher(e, type, t.heros, t.etape, impose) }
        const carte = carteOmbre(tirage.carte)
        return {
          tirage,
          marques: { ids: tirage.cibles, id: e.marques.id + 1 },
          journal: entree(e, `${nomHeros(t.heros)} fait ${valeur} : ${type === 'bonus' ? 'bonus' : 'malus'}, « ${carte.nom} ».`, type),
        }
      }),

    terminerTirage: () => {
      const e = get()
      const t = e.tirage
      if (!t || !t.carte) return
      const h = t.heros
      let { jetons, finA, restantMs, figurines } = e
      const effets: Effets = { ...e.effets, cartes: { ...e.effets.cartes, [h]: t.carte } }
      const marques: string[] = []
      const base = `${nomHeros(h)} · ${carteOmbre(t.carte).nom}`
      let texte = base
      const bloquePar = () => {
        if (!effets.boucliers.includes(h)) return false
        effets.boucliers = effets.boucliers.filter((b) => b !== h)
        texte += ' : le bouclier protège son île'
        return true
      }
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
          for (const id of t.cibles) {
            if (jetons[id]) {
              jetons = ajouter(jetons, id, -1)
              marques.push(id)
            }
          }
          break
        case 'boussole': {
          const cible = indicesPour(h, t.etape).find((x) => !e.notes[`${x.ile}-${t.etape}-${x.index}`]) ?? indicesPour(h, t.etape)[0]
          if (cible) effets.boussole = { ...effets.boussole, [h]: { etape: t.etape, texte: `Un indice pour toi t'attend chez ${nomHeros(cible.ile)}, ${LIEUX[cible.ile][cible.indice.lieu]}.` } }
          break
        }
        case 'bouclier':
          effets.boucliers = [...effets.boucliers, h]
          break
        case 'savoir':
          effets.savoir = [...effets.savoir, h]
          break
        case 'pont': {
          const pont = `${h}-pont`
          if (jetons[pont]) {
            jetons = ajouter(jetons, pont, -jetons[pont])
            marques.push(pont)
          }
          effets.effondres = effets.effondres.filter((p) => p !== pont)
          effets.ponts = [...effets.ponts, pont]
          break
        }
        case 'envahissante':
          if (bloquePar()) break
          for (const id of t.cibles) {
            if (totalBrume(jetons) < JETONS_BRUME) jetons = ajouter(jetons, id, 1)
            marques.push(id)
          }
          break
        case 'effondre':
          if (bloquePar()) break
          if (t.cibles[0] && totalBrume(jetons) < JETONS_BRUME) {
            jetons = ajouter(jetons, t.cibles[0], 1)
            effets.effondres = [...effets.effondres, t.cibles[0]]
            marques.push(t.cibles[0])
          }
          break
        case 'presage':
          effets.presage = [...effets.presage, h]
          break
        case 'tempete': {
          const cible = lieuPrecedent({ figurines, jetons }, h)
          if (cible) {
            figurines = { ...figurines, [h]: cible }
            marques.push(cible)
          }
          break
        }
        case 'illusion':
          effets.illusion = { ...effets.illusion, [h]: `${h}-${LIEU_ETAPE[t.etape]}` }
          break
      }
      const suivant = t.source === 'de' && t.file.length > 0 ? tirageDe(t.etape, t.file) : null
      set((s) => ({
        jetons,
        finA,
        restantMs,
        figurines,
        effets,
        tirage: suivant,
        retourScan: s.retourScan && !s.retourScan.juste ? null : s.retourScan,
        clignote: carteOmbre(t.carte!).type === 'malus' ? Date.now() : s.clignote,
        marques: { ids: marques, id: s.marques.id + 1 },
        journal: t.source === 'erreur' || texte !== base ? entree({ ...s, finA, restantMs }, `${texte}.`, carteOmbre(t.carte!).type) : s.journal,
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
    effets: e.effets,
  })
})

export function lumiereDuPhare(resolues: number, statut: Statut) {
  if (statut === 'victoire') return 1.6
  if (statut === 'defaite') return 0
  return 0.25 + 0.75 * (resolues / (HEROS.length * ETAPES.length))
}
