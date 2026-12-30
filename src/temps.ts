export const MINUTE = 60000

let decalage = 0

export function maintenant() {
  return Date.now() + decalage
}

export function reglerHorloge(heureServeur: number) {
  const ecart = heureServeur - Date.now()
  if (Math.abs(ecart - decalage) > 400) decalage = ecart
}

export function restantDe(p: { finA: number | null; restantMs: number }, instant = maintenant()) {
  return p.finA ? Math.max(0, p.finA - instant) : p.restantMs
}

export function formater(ms: number) {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
