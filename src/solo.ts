import { create } from 'zustand'
import { CARTES, HEROS, INGREDIENTS, LIEU_ETAPE, OBJETS_MANQUANTS, RITUELS, destinataireCarte, type HerosId } from './data'
import { INDICES } from './longuevue/contenu'
import { agirPour, reprendre, suspendre, useReseau } from './reseau'
import { ETAPE_FINALE, useJeu } from './store'

const BATTEMENT = 250

export interface Parole {
  id: string
  qui: HerosId
  etape: number
  texte: string
  carte?: string
}

interface EtatSolo {
  moi: HerosId | null
  paroles: Parole[]
  dits: Record<string, boolean>
  confies: Record<string, HerosId>
}

export const useSolo = create<EtatSolo>(() => ({ moi: null, paroles: [], dits: {}, confies: {} }))

let temps = 0
let echeances: Record<string, number> = {}
let minuteur = 0

const jeu = () => useJeu.getState()

function attendu(cle: string, delai: number) {
  echeances[cle] ??= temps + delai
  return temps >= echeances[cle]
}

function parler(qui: HerosId, cle: string, texte: string, carte?: string) {
  const id = `${qui}-${cle}`
  useSolo.setState((s) => (s.paroles.some((p) => p.id === id) ? s : { paroles: [...s.paroles, { id, qui, etape: jeu().etape, texte, carte }] }))
}

export const cleDit = (etape: number, pour: HerosId) => `${etape}-${pour}`

export function dire(pour: HerosId) {
  const { etape } = jeu()
  useSolo.setState((s) => ({ dits: { ...s.dits, [cleDit(etape, pour)]: true } }))
}

export const cleConfie = (etape: number, source: HerosId, index: number) => `${etape}-${source}-${index}`

// Le joueur choisit à quel allié confier ce qu'il voit. Un mauvais choix, et l'allié le lui dit.
export function confier(source: HerosId, index: number, a: HerosId) {
  const { etape } = jeu()
  const indice = INDICES[etape]?.[source][index]
  if (!indice) return
  const juste = indice.pour === a
  useSolo.setState((s) => ({
    confies: { ...s.confies, [cleConfie(etape, source, index)]: a },
    dits: juste ? { ...s.dits, [cleDit(etape, a)]: true } : s.dits,
  }))
  if (juste) return
  const marque = indice.objet.type === 'gravure' ? indice.objet.marque : null
  const texte = marque?.imitation && marque.heros === a ? 'On dirait ma marque, mais regarde mieux : ce n’est pas la mienne.' : 'Ça ne me dit rien. Ce n’est pas pour moi.'
  parler(a, `non-${etape}-${source}-${index}`, texte)
}

function indicePour(source: HerosId, pour: HerosId, etape: number) {
  return INDICES[etape]?.[source].find((i) => i.pour === pour)
}

function lancerLesDes(moi: HerosId) {
  const t = jeu().tirage!
  if (t.heros === moi) return
  const cle = `de-${t.etape}-${t.heros}`
  if (!t.carte) {
    if (attendu(cle, 1500)) agirPour(() => jeu().lancerDe(Math.floor(Math.random() * 6) + 1))
  } else if (attendu(`${cle}-fin`, 3800)) agirPour(() => jeu().terminerTirage())
}

function raconter(allie: HerosId, moi: HerosId, rang: number, etape: number) {
  if (etape === 2) {
    if (!attendu(`parle-${etape}-${allie}`, 5000 + rang * 5000)) return
    const carte = CARTES.find((c) => c.heros === moi && destinataireCarte(c) === allie)!
    parler(allie, 'poeme', carte.texte, carte.lettre)
    return
  }
  // L'allié décrit tout ce qu'il voit, sans savoir à qui ça sert : au joueur de trier.
  const vus = INDICES[etape]?.[allie] ?? []
  vus.forEach((indice, i) => {
    if (attendu(`vue-${etape}-${allie}-${i}`, 5000 + rang * 5000 + i * 4000)) parler(allie, `vue-${etape}-${i}`, indice.texte)
  })
}

function relancer(allie: HerosId, etape: number, rang: number) {
  if (!attendu(`relance-${etape}-${allie}`, 45000 + rang * 9000)) return
  parler(allie, `relance-${etape}`, etape === 2 ? 'Tu as une carte de ma couleur devant toi. Tu me lis son poème ?' : etape === 1 ? 'Je cherche encore ma marque. Tu ne l’as pas vue chez toi ?' : 'Il me manque un indice. Tu n’as rien vu chez toi qui ressemble à mon mécanisme ?')
}

function poserIngredients(allie: HerosId, moi: HerosId, dit: boolean) {
  let complet = true
  RITUELS[allie].cartes.forEach((id, i) => {
    const place = `rituel-${allie}-${i + 1}`
    const carte = jeu().ingredients[id]
    if (carte.place === place) return
    complet = false
    const source = HEROS.find((h) => {
      const objet = indicePour(h.id, allie, 1)?.objet
      return objet?.type === 'gravure' && objet.bougies === i + 1
    })!.id
    if (source === moi ? !dit : !attendu(`connu-${allie}-${i}`, 9000 + i * 5000)) return
    if (carte.place?.startsWith(`rituel-${moi}-`)) {
      const nom = INGREDIENTS.find((ing) => ing.id === id)!.nom
      parler(allie, `rends-${id}`, `Cette carte est pour moi : ${nom}. Tu peux la remettre au marché ?`)
      return
    }
    if (attendu(`pose-${allie}-${i}`, 1800)) agirPour(() => jeu().deplacerIngredient(id, 0, 0, place))
  })
  return complet
}

function jouerAllie(allie: HerosId, moi: HerosId, rang: number) {
  const { etape, figurines, resolues } = jeu()
  const lieu = `${allie}-${LIEU_ETAPE[etape]}`
  if (figurines[allie] !== lieu) {
    if (attendu(`lieu-${etape}-${allie}`, 1500 + rang * 900)) {
      delete echeances[`lieu-${etape}-${allie}`]
      agirPour(() => jeu().deplacerFigurine(allie, lieu))
    }
    return
  }
  raconter(allie, moi, rang, etape)
  if (resolues[`${allie}-${etape}`]) return
  const dit = Boolean(useSolo.getState().dits[cleDit(etape, allie)])
  if (!dit) relancer(allie, etape, rang)
  else if (attendu(`merci-${etape}-${allie}`, 700)) parler(allie, `merci-${etape}`, etape === 2 ? 'Merci, je compare avec les deux autres poèmes.' : 'Merci, c’est noté !')

  if (etape === 1) {
    if (poserIngredients(allie, moi, dit) && attendu(`fin-1-${allie}`, 3500)) agirPour(() => jeu().resoudre(allie, 1))
    return
  }
  if (!dit || !attendu(`fin-${etape}-${allie}`, 6000 + rang * 1500)) return
  if (etape === 3) {
    agirPour(() => jeu().resoudre(allie, 3))
    return
  }
  const vraie = CARTES.find((c) => c.heros === allie && c.lettre === OBJETS_MANQUANTS[allie].vraie)!
  const retourScan = jeu().retourScan
  agirPour(() => jeu().scannerCarte(vraie.id))
  useJeu.setState({ retourScan })
}

function aiderAuMot(allies: HerosId[]) {
  if (attendu('mot-1', 25000)) parler(allies[0], 'mot-1', 'Et si ça commençait par TRANS ?')
  if (attendu('mot-2', 55000)) parler(allies[1], 'mot-2', 'Je crois que ça se termine par SION.')
  if (attendu('mot-3', 90000)) parler(allies[2], 'mot-3', 'Trans… mission ! TRANSMISSION !')
}

function battre() {
  const { moi } = useSolo.getState()
  const { commencee, statut, finA, tirage, etape } = jeu()
  if (!moi || !commencee || statut !== 'en-cours' || !finA) return
  temps += BATTEMENT
  if (tirage) return lancerLesDes(moi)
  const allies = HEROS.filter((h) => h.id !== moi).map((h) => h.id)
  if (etape >= ETAPE_FINALE) return aiderAuMot(allies)
  allies.forEach((allie, rang) => {
    const e = jeu()
    if (!e.tirage && e.etape === etape && e.statut === 'en-cours') jouerAllie(allie, moi, rang)
  })
}

export function lancerSolo(moi: HerosId) {
  window.clearInterval(minuteur)
  temps = 0
  echeances = {}
  suspendre()
  jeu().nouvellePartie()
  useReseau.setState({ solo: moi })
  useSolo.setState({ moi, paroles: [], dits: {}, confies: {} })
  jeu().commencerPartie()
  minuteur = window.setInterval(battre, BATTEMENT)
}

export function quitterSolo() {
  window.clearInterval(minuteur)
  useSolo.setState({ moi: null, paroles: [], dits: {}, confies: {} })
  jeu().nouvellePartie()
  reprendre()
}
