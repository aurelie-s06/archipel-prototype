import { useSyncExternalStore } from 'react'
import { abonnerSon, basculerSon, sonActif } from '../sons'

export default function BoutonSon() {
  const actif = useSyncExternalStore(abonnerSon, sonActif)
  return (
    <button className="bouton-son" onClick={basculerSon} aria-pressed={actif} title={actif ? 'Couper le son' : 'Activer le son'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {actif ? (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
      Son
    </button>
  )
}
