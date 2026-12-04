export const MINUTE = 60000

export function restantDe(p: { finA: number | null; restantMs: number }, maintenant = Date.now()) {
  return p.finA ? Math.max(0, p.finA - maintenant) : p.restantMs
}

export function formater(ms: number) {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
