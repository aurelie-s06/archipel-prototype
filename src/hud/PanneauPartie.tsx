import { useEffect, useState } from 'react'
import { ETAPES, HEROS } from '../data'
import { etapeDebloquee, partieCommencee, useJeu } from '../store'
import { MINUTE, formater, restantDe } from '../temps'

function Chrono() {
  const finA = useJeu((e) => e.finA)
  const restantMs = useJeu((e) => e.restantMs)
  const statut = useJeu((e) => e.statut)
  const verifierFin = useJeu((e) => e.verifierFin)
  const [maintenant, setMaintenant] = useState(Date.now)

  useEffect(() => {
    if (!finA) return
    setMaintenant(Date.now())
    const id = setInterval(() => {
      setMaintenant(Date.now())
      verifierFin()
    }, 250)
    return () => clearInterval(id)
  }, [finA, verifierFin])

  const restant = restantDe({ finA, restantMs }, maintenant)
  const alerte = statut === 'en-cours' && restant <= 5 * MINUTE
  return <p className={`chrono${alerte ? ' alerte' : ''}`}>{formater(restant)}</p>
}

export default function PanneauPartie() {
  const etat = useJeu()
  const enCours = etat.statut === 'en-cours'
  const commencee = partieCommencee(etat)

  function nouvellePartie() {
    if (window.confirm('Commencer une nouvelle partie ? Le chrono, la brume, les figurines et le journal seront remis à zéro.')) etat.nouvellePartie()
  }

  return (
    <section className="panneau panneau-partie">
      <h2>Chronomètre</h2>
      <Chrono />
      <div className="rangee">
        {etat.finA ? (
          <button onClick={etat.pause}>Pause</button>
        ) : (
          <button className="principal" onClick={etat.demarrer} disabled={!enCours || !commencee || etat.restantMs <= 0}>
            Reprendre
          </button>
        )}
        <button className="discret" onClick={nouvellePartie}>
          Nouvelle partie
        </button>
      </div>

      <h2 className="intertitre">Étape</h2>
      <div className="etapes">
        {ETAPES.map((et) => (
          <button
            key={et.numero}
            className={`etape${etat.etape === et.numero ? ' active' : ''}`}
            onClick={() => etat.changerEtape(et.numero)}
            disabled={!enCours || !etapeDebloquee(etat.resolues, et.numero)}
            title={etapeDebloquee(etat.resolues, et.numero) ? et.titre : `Verrouillée : les 4 héros doivent d'abord terminer l'étape ${et.numero - 1}`}
          >
            <span className="etape-numero">{et.numero}</span>
            <span className="etape-titre">{et.titre}</span>
            <span className="etape-avancement">{HEROS.filter((h) => etat.resolues[`${h.id}-${et.numero}`]).length}/4</span>
          </button>
        ))}
      </div>
    </section>
  )
}
