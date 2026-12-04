import { useEffect, useRef, useState } from 'react'
import { HEROS, deNom } from '../data'
import { OMBRE, useJeu } from '../store'

const COULEUR_OMBRE = '#8a6fd1'

function Annonce({ joueur, manche }: { joueur: number; manche: number }) {
  const [visible, setVisible] = useState(false)
  const premier = useRef(true)

  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 1900)
    return () => clearTimeout(t)
  }, [joueur, manche])

  if (!visible) return null
  const heros = HEROS[joueur]
  return (
    <div className="annonce" style={{ '--couleur': heros?.couleur ?? COULEUR_OMBRE } as React.CSSProperties} aria-live="polite">
      <p className="annonce-sous">{joueur === 0 ? `Manche ${manche}` : joueur === OMBRE ? 'Les héros ont joué' : 'Joueur suivant'}</p>
      <p className="annonce-titre">{heros ? `À toi, ${heros.nom}` : "L'Ombre se réveille"}</p>
    </div>
  )
}

function useTourOmbre() {
  const joueur = useJeu((e) => e.joueur)
  const ombre = useJeu((e) => e.ombre)
  const roule = useJeu((e) => e.de.roule)
  const choix = useJeu((e) => e.choix)
  const statut = useJeu((e) => e.statut)
  const lancerDe = useJeu((e) => e.lancerDe)

  useEffect(() => {
    if (joueur !== OMBRE || statut !== 'en-cours' || roule || choix) return
    if (ombre !== 'brume' && ombre !== 'evenement') return
    const t = setTimeout(() => lancerDe(ombre === 'brume' ? 'ombre' : 'evenement'), ombre === 'brume' ? 2000 : 2600)
    return () => clearTimeout(t)
  }, [joueur, ombre, roule, choix, statut, lancerDe])
}

export default function BandeauTour() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const finA = useJeu((e) => e.finA)
  const manche = useJeu((e) => e.manche)
  const joueur = useJeu((e) => e.joueur)
  const deplace = useJeu((e) => e.deplace)
  const explore = useJeu((e) => e.explore)
  const ombre = useJeu((e) => e.ombre)
  const choix = useJeu((e) => e.choix)
  const roule = useJeu((e) => e.de.roule)
  const finirTour = useJeu((e) => e.finirTour)
  const mancheSuivante = useJeu((e) => e.mancheSuivante)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const demarrer = useJeu((e) => e.demarrer)
  useTourOmbre()

  if (!commencee || statut !== 'en-cours') return null
  const heros = HEROS[joueur]
  const couleur = heros?.couleur ?? COULEUR_OMBRE

  return (
    <>
      <section className={`tour${heros ? '' : ' tour-ombre'}`} style={{ '--couleur': couleur } as React.CSSProperties} aria-live="polite">
        <ol className="tour-ordre" aria-label="Ordre de jeu">
          {HEROS.map((h, i) => (
            <li key={h.id} className={`${i === joueur ? 'actif' : ''}${i < joueur ? ' joue' : ''}`} style={{ '--couleur': h.couleur } as React.CSSProperties} title={h.nom}>
              {h.nom[0]}
            </li>
          ))}
          <li className={`tour-ordre-ombre${joueur === OMBRE ? ' actif' : ''}`} style={{ '--couleur': COULEUR_OMBRE } as React.CSSProperties} title="L'Ombre">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M13.5 3.5a7 7 0 1 0 3 10.5 6 6 0 0 1-3-10.5z" fill="currentColor" />
            </svg>
          </li>
        </ol>

        <div className="tour-corps">
          <p className="tour-manche">Manche {manche}</p>
          <h2 className="tour-titre">{heros ? `Au tour ${deNom(heros.nom)}` : "L'Ombre joue"}</h2>

          {!finA ? (
            <div className="tour-actions">
              <p className="tour-etat">Partie en pause.</p>
              <button className="principal" onClick={demarrer}>
                Reprendre
              </button>
            </div>
          ) : heros ? (
            <>
              <ul className="tour-etapes">
                <li className={deplace ? 'fait' : ''}>Déplace ta figurine sur ton île</li>
                <li className={explore ? 'fait' : ''}>Explore avec ta longue-vue</li>
              </ul>
              <div className="tour-actions">
                <button onClick={() => ouvrir(heros.id)}>Ma longue-vue</button>
                <button className="principal" onClick={finirTour}>
                  {joueur === OMBRE - 1 ? "Terminer · à l'Ombre" : `Terminer · à ${HEROS[joueur + 1].nom}`}
                </button>
              </div>
            </>
          ) : (
            <div className="tour-actions">
              <p className="tour-etat">
                {ombre === 'brume' && (roule ? 'Le dé de la brume roule…' : "L'Ombre lance le dé de la brume…")}
                {ombre === 'evenement' && (roule ? 'Le dé du destin roule…' : choix ? 'Faites votre choix dans le panneau de droite.' : 'Puis elle lance le dé du destin…')}
                {ombre === 'fini' && (choix ? 'Faites votre choix dans le panneau de droite.' : 'La brume retombe. Préparez-vous.')}
              </p>
              {ombre === 'fini' && (
                <button className="principal" onClick={mancheSuivante} disabled={choix !== null}>
                  Manche suivante
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      <Annonce joueur={joueur} manche={manche} />
    </>
  )
}
