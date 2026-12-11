import { useEffect, useState } from 'react'
import { jouer } from '../sons'

export interface ProprietesEnigme {
  resolu: boolean
  resoudre: (reussi?: boolean) => void
}

export type Retour = { type: 'ok' | 'erreur' | 'info'; texte: string } | null

export function useRetour() {
  const [retour, setRetour] = useState<Retour>(null)
  useEffect(() => {
    if (!retour || retour.type === 'ok') return
    const id = setTimeout(() => setRetour(null), 3500)
    return () => clearTimeout(id)
  }, [retour])
  const definir = (r: Retour) => {
    if (r?.type === 'erreur') jouer('erreur')
    setRetour(r)
  }
  return [retour, definir] as const
}

export function Message({ retour }: { retour: Retour }) {
  if (!retour) return null
  return (
    <p className={`lv-message lv-message-${retour.type}`} role="status">
      {retour.texte}
    </p>
  )
}

export function Reussite({ texte, children }: { texte: string; children?: React.ReactNode }) {
  return (
    <div className="lv-reussite">
      <span className="lv-tampon">Résolue</span>
      <p className="lv-reussite-titre">{texte}</p>
      {children}
    </div>
  )
}

export function sansAccents(texte: string) {
  return texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toUpperCase()
}

export function egal<T>(a: T[], b: T[]) {
  return a.length === b.length && a.every((v, i) => v === b[i])
}
