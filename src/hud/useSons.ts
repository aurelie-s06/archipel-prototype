import { useEffect } from 'react'
import { jouer } from '../sons'
import { suivreJeu } from '../reseau'
import { totalBrume } from '../store'

function compter(resolues: Record<string, boolean>) {
  return Object.values(resolues).filter(Boolean).length
}

export default function useSons() {
  useEffect(
    () =>
      suivreJeu((e, p) => {
        if (e.statut !== p.statut) {
          if (e.statut === 'victoire') jouer('victoire')
          else if (e.statut === 'defaite') jouer('defaite')
          return
        }
        if (e.alerte && !e.alerte.bonne && e.alerte.id !== p.alerte?.id) jouer('erreur')
        if (compter(e.resolues) > compter(p.resolues)) jouer('reussite')
        else if (totalBrume(e.jetons) > totalBrume(p.jetons)) jouer('malus')
        else if (totalBrume(e.jetons) < totalBrume(p.jetons)) jouer('bonus')
        else if (e.figurines !== p.figurines) jouer('figurine')
        else if (e.ingredients !== p.ingredients) jouer('encastre')
        else if (e.cartes !== p.cartes) jouer('carte')
      }),
    []
  )
}
