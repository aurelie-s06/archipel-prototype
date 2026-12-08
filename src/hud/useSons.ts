import { useEffect } from 'react'
import { jouer } from '../sons'
import { totalBrume, useJeu } from '../store'

function compter(resolues: Record<string, boolean>) {
  return Object.values(resolues).filter(Boolean).length
}

export default function useSons() {
  useEffect(
    () =>
      useJeu.subscribe((e, p) => {
        if (e.statut !== p.statut) {
          if (e.statut === 'victoire') jouer('victoire')
          else if (e.statut === 'defaite') jouer('defaite')
          return
        }
        if (e.alerte && e.alerte.id !== p.alerte?.id) jouer('erreur')
        if (compter(e.resolues) > compter(p.resolues)) jouer('reussite')
        else if (totalBrume(e.jetons) > totalBrume(p.jetons)) jouer('malus')
        else if (totalBrume(e.jetons) < totalBrume(p.jetons)) jouer('bonus')
        else if (e.visions !== p.visions) jouer('bonus')
        else if (e.fragments !== p.fragments) {
          const encastre = Object.entries(e.fragments).some(([id, f]) => f.encoche && f.encoche !== p.fragments[id as keyof typeof p.fragments].encoche)
          jouer(encastre ? 'encastre' : 'figurine')
        } else if (e.figurines !== p.figurines) jouer('figurine')
        else if (e.cartes !== p.cartes) jouer('carte')
      }),
    []
  )
}
