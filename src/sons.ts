import { charger, sauver } from './storage'

export type Son =
  | 'de'
  | 'jeton'
  | 'figurine'
  | 'carte'
  | 'encastre'
  | 'reussite'
  | 'erreur'
  | 'brume'
  | 'bonus'
  | 'malus'
  | 'victoire'
  | 'defaite'

const CLE = 'archipel-son'
let contexte: AudioContext | null = null
let bruit: AudioBuffer | null = null
let actif = charger<boolean>(CLE, true)
const abonnes = new Set<() => void>()

export function sonActif() {
  return actif
}

export function basculerSon() {
  actif = !actif
  sauver(CLE, actif)
  abonnes.forEach((f) => f())
}

export function abonnerSon(f: () => void) {
  abonnes.add(f)
  return () => {
    abonnes.delete(f)
  }
}

function audio() {
  if (!contexte) {
    const Constructeur = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Constructeur) return null
    contexte = new Constructeur()
    bruit = contexte.createBuffer(1, contexte.sampleRate, contexte.sampleRate)
    const donnees = bruit.getChannelData(0)
    for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1
  }
  if (contexte.state === 'suspended') contexte.resume()
  return contexte
}

function note(ctx: AudioContext, frequence: number, debut: number, duree: number, options: { type?: OscillatorType; volume?: number; glisse?: number } = {}) {
  const { type = 'sine', volume = 0.2, glisse } = options
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequence, debut)
  if (glisse) osc.frequency.exponentialRampToValueAtTime(glisse, debut + duree)
  gain.gain.setValueAtTime(0.0001, debut)
  gain.gain.exponentialRampToValueAtTime(volume, debut + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree)
  osc.connect(gain).connect(ctx.destination)
  osc.start(debut)
  osc.stop(debut + duree + 0.05)
}

function souffle(ctx: AudioContext, debut: number, duree: number, options: { filtre?: BiquadFilterType; frequence?: number; vers?: number; volume?: number } = {}) {
  if (!bruit) return
  const { filtre = 'bandpass', frequence = 1200, vers, volume = 0.2 } = options
  const source = ctx.createBufferSource()
  source.buffer = bruit
  const f = ctx.createBiquadFilter()
  f.type = filtre
  f.frequency.setValueAtTime(frequence, debut)
  if (vers) f.frequency.exponentialRampToValueAtTime(vers, debut + duree)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, debut)
  gain.gain.exponentialRampToValueAtTime(volume, debut + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree)
  source.connect(f).connect(gain).connect(ctx.destination)
  source.start(debut, Math.random() * 0.5)
  source.stop(debut + duree + 0.05)
}

export function jouer(son: Son) {
  if (!actif) return
  const ctx = audio()
  if (!ctx) return
  const t = ctx.currentTime + 0.01

  switch (son) {
    case 'de':
      ;[0, 0.11, 0.2, 0.34, 0.5, 0.72, 0.98].forEach((d, i) => {
        souffle(ctx, t + d, 0.05, { frequence: 2200 - i * 150, volume: 0.35 - i * 0.03 })
        note(ctx, 320 - i * 15, t + d, 0.04, { type: 'triangle', volume: 0.08 })
      })
      break
    case 'jeton':
      note(ctx, 420, t, 0.09, { type: 'triangle', volume: 0.18, glisse: 260 })
      souffle(ctx, t, 0.05, { frequence: 3000, volume: 0.12 })
      break
    case 'figurine':
      note(ctx, 220, t, 0.12, { type: 'sine', volume: 0.25, glisse: 140 })
      souffle(ctx, t, 0.04, { frequence: 900, volume: 0.15 })
      break
    case 'carte':
      souffle(ctx, t, 0.16, { filtre: 'highpass', frequence: 1500, vers: 5000, volume: 0.12 })
      break
    case 'encastre':
      note(ctx, 880, t, 0.08, { type: 'square', volume: 0.05 })
      note(ctx, 1320, t + 0.05, 0.25, { type: 'sine', volume: 0.12 })
      break
    case 'reussite':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(ctx, f, t + i * 0.09, 0.35, { type: 'triangle', volume: 0.14 }))
      break
    case 'erreur':
      note(ctx, 330, t, 0.16, { type: 'sawtooth', volume: 0.06 })
      note(ctx, 247, t + 0.14, 0.28, { type: 'sawtooth', volume: 0.06 })
      break
    case 'brume':
      souffle(ctx, t, 1.4, { filtre: 'lowpass', frequence: 400, vers: 120, volume: 0.35 })
      note(ctx, 62, t, 1.3, { volume: 0.25 })
      break
    case 'bonus':
      ;[880, 1174.66, 1567.98].forEach((f, i) => note(ctx, f, t + i * 0.07, 0.5, { volume: 0.1 }))
      break
    case 'malus':
      note(ctx, 196, t, 0.5, { type: 'triangle', volume: 0.15, glisse: 130 })
      souffle(ctx, t, 0.6, { filtre: 'lowpass', frequence: 600, vers: 150, volume: 0.2 })
      break
    case 'victoire':
      ;[392, 523.25, 659.25, 783.99].forEach((f, i) => note(ctx, f, t + i * 0.16, 0.5, { type: 'triangle', volume: 0.16 }))
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f) => note(ctx, f, t + 0.7, 2.2, { type: 'sine', volume: 0.08 }))
      break
    case 'defaite':
      ;[392, 349.23, 311.13, 261.63].forEach((f, i) => note(ctx, f, t + i * 0.35, 0.7, { type: 'triangle', volume: 0.14 }))
      souffle(ctx, t, 2.5, { filtre: 'lowpass', frequence: 500, vers: 100, volume: 0.25 })
      break
  }
}
