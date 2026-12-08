import { create } from 'zustand'
import { BONUS, BRUME_MAX, CARTES, DUREE_PAR_DEFAUT, ETAPES, FRAGMENTS, HEROS, MALUS, brumesPourDe, destinataireCarte, deNom, type Evenement, type HerosId, type Symbole } from './data'
import { BRUME_QUAI, CASES, EMPLACEMENTS, ENCOCHES, ILES, PIOCHE, limiterATable, placeDansZone } from './plateau'
import { ENIGMES } from './longuevue/contenu'
import { charger, sauver } from './storage'
import { MINUTE, formater, restantDe } from './temps'

export type Vue = 'table' | 'dessus'
export type Figurines = Record<HerosId, string>
export type Jetons = Record<string, number>
export type Statut = 'en-cours' | 'victoire' | 'defaite'
export type TypeEntree = 'info' | 'bonus' | 'malus' | 'victoire' | 'defaite'
export type TypeLancer = 'ombre' | 'evenement'
export type PhaseOmbre = 'brume' | 'evenement' | 'fini' | null
export const OMBRE = HEROS.length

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

export type Cartes = Record<string, EtatCarte>
export type Fragments = Record<Symbole, EtatFragment>

interface Pieces {
  figurines: Figurines
  jetons: Jetons
  cartes: Cartes
  fragments: Fragments
}

interface Partie {
  commencee: boolean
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
  resolues: Record<string, boolean>
  manche: number
  joueur: number
  deplace: boolean
  explore: boolean
  ombre: PhaseOmbre
  lancers: Resultat[]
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
  longueVue: HerosId | null
  ouvrirLongueVue: (heros: HerosId | null) => void
  lancerPartie: () => void
  finirTour: () => void
  mancheSuivante: () => void
  resterSurPlace: () => void
  resoudre: (heros: HerosId, etape: number) => void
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
  deplacerCarte: (id: string, x: number, z: number) => void
  retournerCarte: (id: string) => void
  distribuerCartes: () => void
  ramasserCartes: () => void
  encastrerFragment: (id: Symbole, encoche: string) => void
  poserFragment: (id: Symbole, x: number, z: number) => void
}

const CLE_PIECES = 'archipel-plateau'
const CLE_PARTIE = 'archipel-partie'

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
      const ile = ILES.find((i) => i.id === f.ile)!
      return [f.id, { encoche: null, x: ile.x, z: ile.z }]
    })
  ) as Fragments
}

function piecesInitiales(): Pieces {
  return {
    figurines: Object.fromEntries(HEROS.map((h) => [h.id, `${h.id}-1`])) as Figurines,
    jetons: {},
    cartes: cartesEnPioche(),
    fragments: fragmentsInitiaux(),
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

function partieInitiale(dureeMin = DUREE_PAR_DEFAUT): Partie {
  return {
    commencee: false,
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
    resolues: {},
    manche: 1,
    joueur: 0,
    deplace: false,
    explore: false,
    ombre: null,
    lancers: [],
  }
}

export function herosActif(p: Pick<Partie, 'commencee' | 'joueur' | 'statut'>): HerosId | null {
  if (!p.commencee || p.statut !== 'en-cours') return null
  return HEROS[p.joueur]?.id ?? null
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

export function partieCommencee(p: Partie) {
  return p.commencee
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
  const cartes = cartesEnPioche()
  for (const c of CARTES) {
    const sauvee = sauve.cartes?.[c.id]
    if (sauvee && estNombre(sauvee.x) && estNombre(sauvee.z) && estNombre(sauvee.rot) && estNombre(sauvee.ordre))
      cartes[c.id] = { x: sauvee.x, z: sauvee.z, rot: sauvee.rot, ordre: sauvee.ordre, recto: Boolean(sauvee.recto) }
  }
  const fragments = fragmentsInitiaux()
  for (const f of FRAGMENTS) {
    const sauve2 = sauve.fragments?.[f.id]
    if (sauve2 && estNombre(sauve2.x) && estNombre(sauve2.z))
      fragments[f.id] = { x: sauve2.x, z: sauve2.z, encoche: ENCOCHES.some((e) => e.id === sauve2.encoche) ? sauve2.encoche : null }
  }
  return { figurines, jetons: totalBrume(jetons) <= BRUME_MAX ? jetons : {}, cartes, fragments }
}

function chargerPartie(): Partie {
  const sauve = charger<Partial<Partie>>(CLE_PARTIE, {})
  const partie = { ...partieInitiale(), ...sauve }
  if (!Array.isArray(partie.journal)) partie.journal = []
  if (typeof partie.resolues !== 'object' || partie.resolues === null) partie.resolues = {}
  if (!Number.isInteger(partie.joueur) || partie.joueur < 0 || partie.joueur > OMBRE) partie.joueur = 0
  if (!Number.isInteger(partie.manche) || partie.manche < 1) partie.manche = 1
  if (!['brume', 'evenement', 'fini', null].includes(partie.ombre)) partie.ombre = null
  if (partie.joueur === OMBRE && !partie.ombre) partie.ombre = 'brume'
  if (!Array.isArray(partie.lancers)) partie.lancers = []
  while (partie.etape > 1 && !etapeDebloquee(partie.resolues, partie.etape)) partie.etape -= 1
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

function enigmeTitre(etape: number, heros: HerosId) {
  return ENIGMES[etape]?.[heros]?.titre ?? `étape ${etape}`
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
      longueVue: null,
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
    longueVue: null,
    ouvrirLongueVue: (heros) => set((e) => ({ longueVue: heros, explore: e.explore || (heros !== null && heros === herosActif(e)) })),
    lancerPartie: () =>
      set((e) => {
        if (e.commencee || e.statut !== 'en-cours') return e
        const cartes = cartesDistribuees()
        const suivant = { ...e, finA: Date.now() + e.restantMs }
        let journal = entree(suivant, 'La partie commence. Les cartes vérité sont distribuées.')
        journal = entree({ ...suivant, journal }, `Manche 1 : au tour ${deNom(HEROS[0].nom)}.`)
        return { commencee: true, finA: suivant.finA, cartes, manche: 1, joueur: 0, deplace: false, explore: false, ombre: null, journal }
      }),
    finirTour: () =>
      set((e) => {
        if (!herosActif(e) || e.joueur >= OMBRE) return e
        const joueur = e.joueur + 1
        if (joueur === OMBRE)
          return { joueur, ombre: 'brume', lancers: [], resultat: null, longueVue: null, deplace: false, explore: false, journal: entree(e, "Tous les héros ont joué : au tour de l'Ombre.", 'malus') }
        return { joueur, deplace: false, explore: false, longueVue: null, journal: entree(e, `Au tour ${deNom(HEROS[joueur].nom)}.`) }
      }),
    mancheSuivante: () =>
      set((e) => {
        if (e.joueur !== OMBRE || e.ombre !== 'fini' || e.choix || e.statut !== 'en-cours') return e
        const manche = e.manche + 1
        return { manche, joueur: 0, ombre: null, lancers: [], deplace: false, explore: false, resultat: null, journal: entree(e, `Manche ${manche} : au tour ${deNom(HEROS[0].nom)}.`) }
      }),
    resoudre: (heros, etape) =>
      set((e) => {
        const cle = `${heros}-${etape}`
        if (e.resolues[cle]) return e
        const resolues = { ...e.resolues, [cle]: true }
        const nom = HEROS.find((h) => h.id === heros)!.nom
        let journal = entree(e, `${nom} a résolu « ${enigmeTitre(etape, heros)} ».`, 'bonus')
        if (!etapeTerminee(resolues, etape) || etape !== e.etape || etape >= ETAPES.length) return { resolues, journal }
        journal = entree({ ...e, journal }, `Étape ${etape} terminée par toute l'équipe ! Place à l'étape ${etape + 1} : ${ETAPES[etape].titre}.`, 'bonus')
        return { resolues, journal, etape: etape + 1 }
      }),

    choisirVue: (vue) => set((e) => ({ vue, demandeVue: e.demandeVue + 1 })),
    resterSurPlace: () => set((e) => (herosActif(e) ? { deplace: true } : e)),
    deplacerFigurine: (heros, emplacement) =>
      set((e) => (e.figurines[heros] === emplacement ? e : { figurines: { ...e.figurines, [heros]: emplacement }, deplace: e.deplace || heros === herosActif(e) })),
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
        return { finA: suivant.finA, commencee: true, journal: entree(suivant, partieCommencee(e) ? 'Reprise.' : 'La partie commence.') }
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
      set((e) =>
        e.etape === etape || !etapeDebloquee(e.resolues, etape) ? e : { etape, journal: entree(e, `Étape ${etape} : ${ETAPES[etape - 1].titre}.`) }
      ),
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
      const tourOmbre = e.joueur === OMBRE
      set({ de: { ...e.de, roule: false } })
      if (tourOmbre) set({ ombre: type === 'ombre' ? 'evenement' : 'fini' })
      const consigner = () => {
        const r = get().resultat
        if (tourOmbre && r) set((s) => ({ lancers: [...s.lancers, r] }))
      }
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
        consigner()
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
      consigner()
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
    distribuerCartes: () =>
      set((e) => {
        const cartes = cartesDistribuees()
        return { cartes, journal: entree(e, 'Cartes vérité distribuées : 3 par joueur.') }
      }),
    ramasserCartes: () => set({ cartes: cartesEnPioche() }),
    encastrerFragment: (id, encoche) =>
      set((e) => {
        const fragments = { ...e.fragments }
        const occupant = FRAGMENTS.find((f) => f.id !== id && fragments[f.id].encoche === encoche)
        if (occupant) fragments[occupant.id] = { ...e.fragments[id] }
        fragments[id] = { ...fragments[id], encoche }
        const complet = FRAGMENTS.every((f) => fragments[f.id].encoche === f.encoche)
        const dejaComplet = FRAGMENTS.every((f) => e.fragments[f.id].encoche === f.encoche)
        return complet && !dejaComplet
          ? { fragments, journal: entree(e, 'Les 4 fragments de lentille sont en place autour du phare.', 'bonus') }
          : { fragments }
      }),
    poserFragment: (id, x, z) => set((e) => ({ fragments: { ...e.fragments, [id]: { encoche: null, ...limiterATable(x, z) } } })),
  }
})

useJeu.subscribe((e) => {
  sauver(CLE_PIECES, { figurines: e.figurines, jetons: e.jetons, cartes: e.cartes, fragments: e.fragments })
  sauver(CLE_PARTIE, {
    commencee: e.commencee,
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
    resolues: e.resolues,
    manche: e.manche,
    joueur: e.joueur,
    deplace: e.deplace,
    explore: e.explore,
    ombre: e.ombre,
    lancers: e.lancers,
  })
})

export function lumiereDuPhare(brume: number, statut: Statut) {
  if (statut === 'victoire') return 1.6
  if (statut === 'defaite') return 0
  return Math.max(0.08, 1 - brume / BRUME_MAX)
}
