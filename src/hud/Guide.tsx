import { useEffect, useRef, useState } from 'react'
import { HEROS, deNom, type Heros } from '../data'
import { EMPLACEMENTS } from '../plateau'
import { OMBRE, useJeu, type Resultat } from '../store'

const COULEUR_OMBRE = '#9b82e0'

function Lune() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M13.5 3.5a7 7 0 1 0 3 10.5 6 6 0 0 1-3-10.5z" fill="currentColor" />
    </svg>
  )
}

function Annonce({ joueur, manche }: { joueur: number; manche: number }) {
  const [visible, setVisible] = useState(false)
  const premier = useRef(true)

  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 1800)
    return () => clearTimeout(t)
  }, [joueur, manche])

  if (!visible) return null
  const heros = HEROS[joueur]
  return (
    <div className="annonce" style={{ '--couleur': heros?.couleur ?? COULEUR_OMBRE } as React.CSSProperties} aria-hidden="true">
      <p className="annonce-sous">{joueur === 0 ? `Manche ${manche}` : joueur === OMBRE ? 'Les quatre héros ont joué' : 'Joueur suivant'}</p>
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
  const finA = useJeu((e) => e.finA)
  const lancerDe = useJeu((e) => e.lancerDe)

  useEffect(() => {
    if (joueur !== OMBRE || statut !== 'en-cours' || !finA || roule || choix) return
    if (ombre !== 'brume' && ombre !== 'evenement') return
    const t = setTimeout(() => lancerDe(ombre === 'brume' ? 'ombre' : 'evenement'), ombre === 'brume' ? 2200 : 2400)
    return () => clearTimeout(t)
  }, [joueur, ombre, roule, choix, statut, finA, lancerDe])
}

const ETAPES_TOUR = ['Se déplacer', 'Explorer', 'Passer la main']

function TourHeros({ heros, joueur }: { heros: Heros; joueur: number }) {
  const deplace = useJeu((e) => e.deplace)
  const explore = useJeu((e) => e.explore)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const resterSurPlace = useJeu((e) => e.resterSurPlace)
  const finirTour = useJeu((e) => e.finirTour)
  const pas = !deplace ? 0 : !explore ? 1 : 2
  const suivant = HEROS[joueur + 1]

  return (
    <>
      <ol className="guide-pas">
        {ETAPES_TOUR.map((t, i) => (
          <li key={t} className={i < pas ? 'fait' : i === pas ? 'actuel' : ''}>
            <span>{i < pas ? '✓' : i + 1}</span>
            {t}
          </li>
        ))}
      </ol>

      {pas === 0 && (
        <div className="guide-consigne">
          <p>
            Glisse <strong>ta figurine {heros.nom}</strong>, celle qui scintille, vers une case de {heros.ile} : la case 1, 2, 3 ou le bord du pont.
          </p>
          <div className="guide-boutons">
            <button onClick={resterSurPlace}>Rester sur place</button>
          </div>
        </div>
      )}
      {pas === 1 && (
        <div className="guide-consigne">
          <p>Regarde dans ta longue-vue : tente ton énigme et lis à voix haute les indices qui servent aux autres.</p>
          <div className="guide-boutons">
            <button className="guide-principal" onClick={() => ouvrir(heros.id)}>
              Ouvrir ma longue-vue
            </button>
          </div>
        </div>
      )}
      {pas === 2 && (
        <div className="guide-consigne">
          <p>{suivant ? `Ton tour est terminé. Passe le relais à ${suivant.nom}.` : "Tu es le dernier à jouer. Quand tu passes la main, l'Ombre se réveille."}</p>
          <div className="guide-boutons">
            <button onClick={() => ouvrir(heros.id)}>Rouvrir ma longue-vue</button>
            <button className="guide-principal" onClick={finirTour}>
              {suivant ? `Au tour ${deNom(suivant.nom)}` : "Réveiller l'Ombre"}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function nomsLieux(ids: string[]) {
  return ids.map((id) => EMPLACEMENTS[id].nom).join(', ')
}

function LigneLancer({ r }: { r: Resultat }) {
  if (r.type === 'ombre') {
    const n = r.lieux.length
    return (
      <li className="guide-lancer malus">
        <span className="guide-face">{r.face}</span>
        <p>
          <strong>Dé de la brume.</strong> {n === 0 ? 'Aucun jeton ne tombe.' : `${n} jeton${n > 1 ? 's' : ''} de brume tombe${n > 1 ? 'nt' : ''} sur : ${nomsLieux(r.lieux)}.`}
          {r.protegee && ` ${HEROS.find((h) => h.id === r.protegee)?.ile} était protégée.`}
        </p>
      </li>
    )
  }
  return (
    <li className={`guide-lancer ${r.bonus ? 'bonus' : 'malus'}`}>
      <span className="guide-face">{r.face}</span>
      <p>
        <strong>Dé du destin, {r.bonus ? 'pair : un bonus' : 'impair : un malus'}.</strong> « {r.carte.titre} » : {r.carte.texte}
        {r.lieux.length > 0 && ` Brume posée sur : ${nomsLieux(r.lieux)}.`}
      </p>
    </li>
  )
}

function TourOmbre() {
  const ombre = useJeu((e) => e.ombre)
  const lancers = useJeu((e) => e.lancers)
  const roule = useJeu((e) => e.de.roule)
  const choix = useJeu((e) => e.choix)
  const manche = useJeu((e) => e.manche)
  const choisirBouclier = useJeu((e) => e.choisirBouclier)
  const passerChoix = useJeu((e) => e.passerChoix)
  const mancheSuivante = useJeu((e) => e.mancheSuivante)
  const attente = ombre === 'brume' ? 'Le dé de la brume' : ombre === 'evenement' ? 'Le dé du destin' : null

  return (
    <div className="guide-consigne">
      <ul className="guide-lancers">
        {lancers.map((r, i) => (
          <LigneLancer key={i} r={r} />
        ))}
        {attente && !choix && (
          <li className="guide-lancer attente">
            <span className="guide-face">?</span>
            <p>{attente} {roule ? 'roule…' : 'va être lancé…'}</p>
          </li>
        )}
      </ul>

      {choix?.type === 'bouclier' && (
        <div className="guide-choix">
          <p>Quelle île protéger de la brume au prochain tour de l'Ombre ?</p>
          <div className="guide-boutons">
            {HEROS.map((h) => (
              <button key={h.id} className="guide-ile" style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => choisirBouclier(h.id)}>
                {h.ile}
              </button>
            ))}
          </div>
        </div>
      )}
      {choix?.type === 'cristal' && (
        <div className="guide-choix">
          <p>Clique sur une pile de brume entourée de vert, sur le plateau, pour en retirer jusqu'à {choix.restant} jetons.</p>
          <div className="guide-boutons">
            <button onClick={passerChoix}>Ne rien retirer</button>
          </div>
        </div>
      )}
      {ombre === 'fini' && !choix && (
        <div className="guide-boutons">
          <button className="guide-principal" onClick={mancheSuivante}>
            Commencer la manche {manche + 1}
          </button>
        </div>
      )}
    </div>
  )
}

export default function Guide() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const finA = useJeu((e) => e.finA)
  const manche = useJeu((e) => e.manche)
  const joueur = useJeu((e) => e.joueur)
  const longueVue = useJeu((e) => e.longueVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const demarrer = useJeu((e) => e.demarrer)
  useTourOmbre()

  if (!commencee || statut !== 'en-cours') return null
  const heros = HEROS[joueur]
  const couleur = heros?.couleur ?? COULEUR_OMBRE

  return (
    <>
      <section className={`guide${heros ? '' : ' guide-ombre'}${longueVue ? ' guide-cache' : ''}`} style={{ '--couleur': couleur } as React.CSSProperties} aria-live="polite">
        <header className="guide-entete">
          <span className="guide-sceau">{heros ? heros.nom[0] : <Lune />}</span>
          <div>
            <p className="guide-sous">
              Manche {manche}
              {heros ? ` · ${heros.ile}` : ' · fin de manche'}
            </p>
            <h2>{heros ? `Au tour ${deNom(heros.nom)}` : "L'Ombre joue"}</h2>
          </div>
          <ol className="guide-ordre" aria-label="Ordre de jeu">
            {HEROS.map((h, i) => (
              <li key={h.id} className={`${i === joueur ? 'actif' : ''}${i < joueur ? ' joue' : ''}`} style={{ '--couleur': h.couleur } as React.CSSProperties} title={h.nom}>
                {h.nom[0]}
              </li>
            ))}
            <li className={joueur === OMBRE ? 'actif' : ''} style={{ '--couleur': COULEUR_OMBRE } as React.CSSProperties} title="L'Ombre">
              <Lune />
            </li>
          </ol>
        </header>

        {!finA ? (
          <div className="guide-consigne">
            <p>La partie est en pause.</p>
            <div className="guide-boutons">
              <button className="guide-principal" onClick={demarrer}>
                Reprendre
              </button>
            </div>
          </div>
        ) : heros ? (
          <TourHeros heros={heros} joueur={joueur} />
        ) : (
          <TourOmbre />
        )}

        {heros && finA && (
          <footer className="guide-autres">
            <span>Les autres peuvent consulter leur longue-vue à tout moment :</span>
            {HEROS.filter((h) => h.id !== heros.id).map((h) => (
              <button key={h.id} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => ouvrir(h.id)} title={`Longue-vue de ${h.nom}`}>
                <i>{h.nom[0]}</i>
                {h.nom}
              </button>
            ))}
          </footer>
        )}
      </section>
      <Annonce joueur={joueur} manche={manche} />
    </>
  )
}
