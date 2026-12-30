import { useEffect } from 'react'
import { create } from 'zustand'
import { CARTES, HEROS, destinataireCarte, lettreDe, type HerosId } from './data'
import { EMPLACEMENTS_RITUEL } from './plateau'
import { charger, sauver } from './storage'
import { nomHeros, useJeu, type EtatJeu } from './store'
import { reglerHorloge } from './temps'

const ADRESSE = './api.php'
const CLE_JETON = 'archipel-jeton'
const CLE_JETONS = 'archipel-jetons'
const DELAI_VISITEUR = 1500
const DELAI_ERREUR = 1200
const DELAI_MAX = 15000

export interface Place {
  present: boolean
  pret: boolean
}

export type Places = Record<HerosId, Place | null>

interface Vue {
  id: string
  version: number
  moi: HerosId | null
  places: Places
  commencee: boolean
  maintenant: number
  signature: string
  etat?: string | null
  refus?: string
  reprise?: boolean
}

interface EtatReseau {
  liaison: 'connexion' | 'ok' | 'perdue'
  moi: HerosId | null
  places: Places
  commencee: boolean
  suspendu: boolean
  solo: HerosId | null
}

export const useReseau = create<EtatReseau>(() => ({
  liaison: 'connexion',
  moi: null,
  places: { ignis: null, vespera: null, aria: null, sombrelune: null },
  commencee: false,
  suspendu: false,
  solo: null,
}))

const PARTAGE = [
  'figurines',
  'jetons',
  'cartes',
  'ingredients',
  'commencee',
  'miseEnPlace',
  'dureeMin',
  'restantMs',
  'finA',
  'etape',
  'statut',
  'motif',
  'journal',
  'resolues',
  'lettres',
  'notes',
  'mot',
  'tirage',
  'effets',
  'clignote',
  'marques',
] as const satisfies readonly (keyof EtatJeu)[]

const COMMANDES = [
  'changerDuree',
  'commencerPartie',
  'lancerDe',
  'terminerTirage',
  'deplacerFigurine',
  'noter',
  'resoudre',
  'scannerCarte',
  'deplacerCarte',
  'deplacerIngredient',
  'prendreIngredient',
  'ecrireMot',
  'saisirMot',
  'pause',
  'demarrer',
  'verifierFin',
] as const satisfies readonly (keyof EtatJeu)[]

type Nom = (typeof COMMANDES)[number]
type Action = (...args: never[]) => unknown

interface Commande {
  nom: Nom
  args: unknown[]
}

const originales = Object.fromEntries(COMMANDES.map((nom) => [nom, useJeu.getState()[nom]])) as Record<Nom, Action>
const reinitialiser = useJeu.getState().nouvellePartie

let jeton = ''
let salonId: string | null = null
let version = -1
let signature = ''
let file: Commande[] = []
let envoi = false
let execution = false
let silence = false

const suiveurs = new Set<() => void>()

export function suivreJeu(surChangement: (e: EtatJeu, avant: EtatJeu) => void) {
  let avant = useJeu.getState()
  const verifier = () => {
    const e = useJeu.getState()
    if (silence || e === avant) return
    const precedent = avant
    avant = e
    surChangement(e, precedent)
  }
  suiveurs.add(verifier)
  const arreter = useJeu.subscribe(verifier)
  return () => {
    suiveurs.delete(verifier)
    arreter()
  }
}

function enSilence(agir: () => void) {
  silence = true
  try {
    agir()
  } finally {
    silence = false
  }
  suiveurs.forEach((verifier) => verifier())
}

function relie() {
  const { moi, suspendu } = useReseau.getState()
  return !suspendu && moi !== null
}

export function useMoi() {
  return useReseau((e) => (e.suspendu ? e.solo : e.moi))
}

export function moiActuel() {
  const { moi, suspendu, solo } = useReseau.getState()
  return suspendu ? solo : moi
}

function refus(nom: Nom, args: unknown[], moi: HerosId): string | null {
  const e = useJeu.getState()
  switch (nom) {
    case 'lancerDe':
    case 'terminerTirage':
      return e.tirage?.heros === moi ? null : `C'est à ${e.tirage ? nomHeros(e.tirage.heros) : 'un autre joueur'} de jouer.`
    case 'deplacerFigurine':
      return args[0] === moi ? null : `Cette figurine est celle de ${nomHeros(args[0] as HerosId)}.`
    case 'resoudre':
    case 'noter':
      return args[0] === moi ? null : 'Cette énigme n’est pas la tienne.'
    case 'scannerCarte': {
      const carte = CARTES.find((c) => c.id === args[0])
      return carte?.heros === moi ? null : 'Cette carte n’est pas de ta couleur.'
    }
    case 'deplacerCarte': {
      const carte = CARTES.find((c) => c.id === args[0])
      return carte && destinataireCarte(carte) === moi ? null : 'Cette carte vérité est devant un autre joueur.'
    }
    case 'deplacerIngredient':
    case 'prendreIngredient': {
      const proprietaire = (place: unknown) => EMPLACEMENTS_RITUEL.find((p) => p.id === place)?.heros ?? moi
      if (proprietaire(e.ingredients[args[0] as string]?.place) !== moi) return 'Cette carte est déjà prise par un autre joueur.'
      if (nom === 'deplacerIngredient' && proprietaire(args[3]) !== moi) return 'Ces emplacements sont ceux d’un autre joueur.'
      return null
    }
    default:
      return null
  }
}

function jouerCommande({ nom, args }: Commande) {
  const avant = useJeu.getState()
  execution = true
  let resultat: unknown
  try {
    resultat = (originales[nom] as (...a: unknown[]) => unknown)(...args)
  } finally {
    execution = false
  }
  const apres = useJeu.getState()
  return { resultat, change: PARTAGE.some((cle) => avant[cle] !== apres[cle]) }
}

function executer(commande: Commande) {
  const moi = moiActuel()!
  const raison = refus(commande.nom, commande.args, moi)
  if (raison) {
    useJeu.getState().signaler(raison)
    return undefined
  }
  const { resultat, change } = jouerCommande(commande)
  if (change && relie()) {
    file.push(commande)
    void envoyer()
  }
  return resultat
}

const toucherCarte = useJeu.getState().toucherCarte
const ouvrirLongueVue = useJeu.getState().ouvrirLongueVue

useJeu.setState({
  toucherCarte: (id) => {
    const moi = moiActuel()
    if (!moi) return toucherCarte(id)
    const e = useJeu.getState()
    const carte = CARTES.find((c) => c.id === id)
    if (!carte) return
    const lecteur = destinataireCarte(carte)
    if (e.etape < 2) return e.signaler("Les cartes vérité servent à l'étape II.")
    if (!e.cartes[id].recto && lecteur !== moi && carte.heros !== moi) return e.signaler(`Cette carte n'est pas pour toi : ${nomHeros(lecteur)} la lit, ${nomHeros(carte.heros)} la choisit.`)
    useJeu.setState({ carteLue: id, retourScan: null, longueVue: null })
  },
  ouvrirLongueVue: (heros) => {
    const moi = moiActuel()
    if (moi && heros && heros !== moi) return useJeu.getState().signaler(`C'est la longue-vue de ${nomHeros(heros)} : demande-lui ce qu'on y voit.`)
    ouvrirLongueVue(heros)
  },
})

useJeu.setState(
  Object.fromEntries(
    COMMANDES.map((nom) => [
      nom,
      (...args: unknown[]) => (!execution && moiActuel() ? executer({ nom, args }) : (originales[nom] as (...a: unknown[]) => unknown)(...args)),
    ]),
  ) as Partial<EtatJeu>,
)

export function agirPour(action: () => void) {
  execution = true
  try {
    action()
  } finally {
    execution = false
  }
}

function instantane() {
  const e = useJeu.getState()
  return JSON.stringify(Object.fromEntries(PARTAGE.map((cle) => [cle, e[cle]])))
}

function appliquer(etat: string | null) {
  const e = useJeu.getState()
  if (etat === null) {
    file = []
    reinitialiser()
    return
  }
  const recu = JSON.parse(etat) as EtatJeu
  if (e.commencee && !recu.commencee) file = []
  const suite: Record<string, unknown> = {}
  for (const cle of PARTAGE) {
    if (cle === 'marques' && recu.marques.id === e.marques.id) continue
    if (JSON.stringify(recu[cle]) !== JSON.stringify(e[cle])) suite[cle] = recu[cle]
  }
  if (Object.keys(suite).length > 0) useJeu.setState(suite as Partial<EtatJeu>)
}

function rejouer() {
  const moi = useReseau.getState().moi
  const attente = file
  file = []
  if (!moi) return
  for (const commande of attente) {
    if (refus(commande.nom, commande.args, moi)) continue
    if (jouerCommande(commande).change) file.push(commande)
  }
}

async function demander(corps: Record<string, unknown>, avec = jeton): Promise<Vue> {
  const controle = new AbortController()
  const minuteur = setTimeout(() => controle.abort(), DELAI_MAX)
  try {
    const reponse = await fetch(ADRESSE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jeton: avec, ...corps }),
      signal: controle.signal,
    })
    if (!reponse.ok) throw new Error(String(reponse.status))
    return (await reponse.json()) as Vue
  } finally {
    clearTimeout(minuteur)
  }
}

function recevoir(vue: Vue, forcer = false) {
  if (useReseau.getState().suspendu) return
  if (!forcer && vue.id === salonId && vue.version < version) return
  reglerHorloge(vue.maintenant)
  signature = vue.signature
  const avant = useReseau.getState()
  if (avant.liaison !== 'ok' || avant.moi !== vue.moi || avant.commencee !== vue.commencee || JSON.stringify(avant.places) !== JSON.stringify(vue.places))
    useReseau.setState({ liaison: 'ok', moi: vue.moi, places: vue.places, commencee: vue.commencee })
  if (vue.moi === null) {
    salonId = null
    version = -1
    file = []
    if (useJeu.getState().commencee) enSilence(reinitialiser)
    return
  }
  const nouveau = vue.id !== salonId || vue.version > version
  if (vue.etat === undefined || (!nouveau && !forcer)) return
  if (file.length > 0 && !forcer) return
  salonId = vue.id
  version = vue.version
  const etat = vue.etat
  enSilence(() => {
    appliquer(etat)
    rejouer()
  })
}

const pauser = (ms: number) => new Promise((fin) => setTimeout(fin, ms))

async function envoyer() {
  if (envoi) return
  envoi = true
  while (file.length > 0 && relie()) {
    const nombre = file.length
    try {
      const vue = await demander({ action: 'etat', id: salonId, version, etat: instantane(), commencee: useJeu.getState().commencee })
      if (!relie()) break
      if (!vue.refus) {
        file.splice(0, nombre)
        salonId = vue.id
        version = vue.version
        recevoir(vue)
      } else {
        if (vue.refus !== 'conflit') file = []
        recevoir(vue.etat === undefined ? await demander({ action: 'suivre' }) : vue, true)
      }
    } catch {
      useReseau.setState({ liaison: 'perdue' })
      await pauser(DELAI_ERREUR)
    }
  }
  envoi = false
}

async function suivre() {
  for (;;) {
    if (useReseau.getState().suspendu) {
      await pauser(300)
      continue
    }
    try {
      const assis = useReseau.getState().moi !== null
      recevoir(await demander({ action: 'suivre', id: salonId, version, ...(assis ? { signature } : {}) }))
      if (useReseau.getState().moi === null) await pauser(DELAI_VISITEUR)
    } catch {
      useReseau.setState({ liaison: 'perdue' })
      await pauser(DELAI_ERREUR)
    }
  }
}

async function demanderAction(corps: Record<string, unknown>) {
  try {
    const vue = await demander({ id: salonId, version, ...corps })
    recevoir(vue)
    return vue.refus ?? null
  } catch {
    useReseau.setState({ liaison: 'perdue' })
    return 'reseau'
  }
}

function retenirJeton() {
  try {
    sessionStorage.setItem(CLE_JETON, jeton)
  } catch {
    return
  } finally {
    sauver(CLE_JETONS, [jeton, ...charger<string[]>(CLE_JETONS, []).filter((j) => j !== jeton)].slice(0, 8))
  }
}

export async function prendreHeros(heros: HerosId) {
  const raison = await demanderAction({ action: 'prendre', heros })
  if (!raison) retenirJeton()
  return raison
}

export const libererPlace = () => demanderAction({ action: 'liberer' })
export const annoncerPret = (pret: boolean) => demanderAction({ action: 'pret', pret })
export const demanderNouvellePartie = () => demanderAction({ action: 'nouvelle' })

export function suspendre() {
  if (useReseau.getState().moi && !useReseau.getState().commencee) void libererPlace()
  file = []
  useReseau.setState({ suspendu: true })
}

export function reprendre() {
  salonId = null
  version = -1
  signature = ''
  useReseau.setState({ suspendu: false, solo: null, liaison: 'connexion', moi: null })
}

async function retrouverJeton() {
  try {
    const garde = sessionStorage.getItem(CLE_JETON)
    if (garde) return garde
  } catch {
    return nouveauJeton()
  }
  for (const ancien of charger<string[]>(CLE_JETONS, [])) {
    try {
      if ((await demander({ action: 'sonder' }, ancien)).reprise) return ancien
    } catch {
      break
    }
  }
  return nouveauJeton()
}

function nouveauJeton() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (o) => o.toString(16).padStart(2, '0')).join('')
}

let demarre = false

export async function demarrerReseau() {
  if (demarre) return
  demarre = true
  jeton = await retrouverJeton()
  retenirJeton()
  window.addEventListener('pagehide', () => {
    if (useReseau.getState().moi) navigator.sendBeacon(ADRESSE, JSON.stringify({ jeton, action: 'quitter' }))
  })
  void suivre()
}

suivreJeu((e, avant) => {
  const moi = moiActuel()
  if (!moi || !e.commencee) return
  if (!avant.commencee) return e.choisirVue('ile')
  if (e.etape !== avant.etape) useJeu.setState({ longueVue: null, carteLue: null, retourScan: null })
  for (let etape = 1; etape <= 3; etape++) {
    const cle = `${moi}-${etape}`
    if (e.lettres[cle] !== undefined && avant.lettres[cle] === undefined)
      e.signaler(e.lettres[cle] ? `Tu gagnes la lettre ${lettreDe(moi, etape)}.` : 'Raté : pas de lettre pour toi à cette étape.', e.lettres[cle])
  }
})

export function usePauseSiAbsent() {
  useEffect(
    () =>
      useReseau.subscribe((e, avant) => {
        if (!relie() || !e.commencee || !avant.commencee) return
        if (HEROS.some((h) => avant.places[h.id]?.present && e.places[h.id] && !e.places[h.id]!.present)) useJeu.getState().pause()
      }),
    [],
  )
}
