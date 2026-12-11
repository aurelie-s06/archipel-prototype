import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ETAPES, HEROS } from '../data'
import { abonnerSon, basculerSon, sonActif } from '../sons'
import { ETAPE_FINALE, totalBrume, useJeu } from '../store'
import { MINUTE, formater, restantDe } from '../temps'
import { useDemo } from './Demo'

const ROMAINS = ['I', 'II', 'III']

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
  return (
    <div className={`barre-bloc barre-chrono${alerte ? ' alerte' : ''}`}>
      <span className="barre-etiquette">{finA || statut !== 'en-cours' ? 'Temps restant' : 'En pause'}</span>
      <span className="barre-valeur">{formater(restant)}</span>
    </div>
  )
}

function Etape() {
  const etape = useJeu((e) => e.etape)
  const resolues = useJeu((e) => e.resolues)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const final = etape >= ETAPE_FINALE
  const faits = HEROS.filter((h) => resolues[`${h.id}-${etape}`])
  return (
    <div className="barre-bloc barre-etape">
      <span className="barre-etiquette">{final ? 'Fin de partie' : `Étape ${ROMAINS[etape - 1]} sur III`}</span>
      <span className="barre-titre">{final ? 'Le mot secret' : ETAPES[etape - 1].titre}</span>
      <span className="barre-heros" title={`${faits.length} héros sur 4 ont résolu leur énigme`}>
        {HEROS.map((h) => (
          <button
            key={h.id}
            className={resolues[`${h.id}-${etape}`] ? 'fait' : ''}
            style={{ '--couleur': h.couleur } as React.CSSProperties}
            onClick={() => ouvrir(h.id)}
            aria-label={`Longue-vue de ${h.nom}${resolues[`${h.id}-${etape}`] ? ', énigme résolue' : ''}`}
            title={`${h.nom} : ouvrir sa longue-vue`}
          />
        ))}
        {!final && <em>{faits.length}/4 énigmes</em>}
      </span>
    </div>
  )
}

function Brume() {
  const brume = useJeu((e) => totalBrume(e.jetons))
  return (
    <div className="barre-bloc barre-brume" title="Chaque jeton Brume rend un lieu inaccessible.">
      <span className="barre-etiquette">Brume sur le plateau</span>
      <span className="barre-valeur">{brume}</span>
      <span className="barre-quai">{brume > 1 ? 'lieux bloqués' : 'lieu bloqué'}</span>
    </div>
  )
}

function Menu() {
  const [ouvert, setOuvert] = useState(false)
  const zone = useRef<HTMLDivElement>(null)
  const finA = useJeu((e) => e.finA)
  const enCours = useJeu((e) => e.statut === 'en-cours')
  const vue = useJeu((e) => e.vue)
  const journal = useJeu((e) => e.journal)
  const choisirVue = useJeu((e) => e.choisirVue)
  const pause = useJeu((e) => e.pause)
  const demarrer = useJeu((e) => e.demarrer)
  const nouvellePartie = useJeu((e) => e.nouvellePartie)
  const lancerDemo = useDemo((e) => e.lancer)
  const son = useSyncExternalStore(abonnerSon, sonActif)

  useEffect(() => {
    if (!ouvert) return
    const fermer = (ev: PointerEvent) => zone.current && !zone.current.contains(ev.target as Node) && setOuvert(false)
    window.addEventListener('pointerdown', fermer)
    return () => window.removeEventListener('pointerdown', fermer)
  }, [ouvert])

  function recommencer() {
    setOuvert(false)
    if (window.confirm('Abandonner cette partie et revenir à l’accueil ?')) nouvellePartie()
  }

  return (
    <div className="menu" ref={zone}>
      <button className="menu-bouton" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>
        Menu
      </button>
      {ouvert && (
        <div className="menu-panneau">
          {enCours && <button onClick={finA ? pause : demarrer}>{finA ? 'Mettre en pause' : 'Reprendre la partie'}</button>}
          <button onClick={() => choisirVue(vue === 'dessus' ? 'table' : 'dessus')}>{vue === 'dessus' ? 'Vue de la table' : 'Vue du dessus'}</button>
          <button onClick={basculerSon}>{son ? 'Couper le son' : 'Activer le son'}</button>
          <button onClick={recommencer}>Nouvelle partie</button>
          <button
            onClick={() => {
              setOuvert(false)
              lancerDemo()
            }}
          >
            Partie de démonstration
          </button>
          <p className="menu-titre">Journal de bord</p>
          <ol className="menu-journal">
            {journal.length === 0 && <li>Rien pour l’instant.</li>}
            {journal.map((j) => (
              <li key={j.id} className={`journal-${j.type}`}>
                <span>{j.chrono}</span>
                {j.texte}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

export default function BarreHaut() {
  return (
    <header className="barre">
      <p className="barre-nom">L'Archipel</p>
      <Chrono />
      <Etape />
      <Brume />
      <Menu />
    </header>
  )
}
