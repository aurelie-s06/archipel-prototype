import { useState } from 'react'
import { HEROS, type HerosId } from '../data'
import { annoncerPret, demanderNouvellePartie, libererPlace, prendreHeros, useReseau, type Place } from '../reseau'
import { useJeu } from '../store'
import { lancerSolo, useSolo } from '../solo'

const DUREES = [20, 30, 40, 45, 60]

function etatPlace(place: Place | null, aMoi: boolean, commencee: boolean) {
  if (!place) return commencee ? '' : 'Libre'
  if (commencee) return place.present ? 'En jeu' : 'Déconnecté'
  if (aMoi) return place.pret ? 'Toi · prêt' : 'Toi'
  return place.pret ? 'Prêt' : 'Choisi'
}

export default function Accueil() {
  const commenceeIci = useJeu((e) => e.commencee)
  const dureeMin = useJeu((e) => e.dureeMin)
  const changerDuree = useJeu((e) => e.changerDuree)
  const commencer = useJeu((e) => e.commencerPartie)
  const signaler = useJeu((e) => e.signaler)
  const solo = useSolo((e) => e.moi !== null)
  const [demo, setDemo] = useState(false)
  const { liaison, moi, places, commencee } = useReseau()

  if (solo || (moi && commencee && commenceeIci)) return null

  const monPret = Boolean(moi && places[moi]?.pret)
  const assis = HEROS.filter((h) => places[h.id])
  const prets = HEROS.filter((h) => places[h.id]?.pret && places[h.id]?.present).length
  const abandonnee = commencee && !moi && HEROS.every((h) => !places[h.id]?.present)
  const complet = !moi && !commencee && assis.length === HEROS.length

  const choisir = async (id: HerosId) => {
    if (demo) {
      setDemo(false)
      lancerSolo(id)
      return
    }
    const raison = id === moi ? await libererPlace() : await prendreHeros(id)
    if (raison === 'pris') signaler('Un autre joueur vient de prendre ce gardien.')
  }

  let consigne = 'Choisis ton gardien : il en faut quatre différents.'
  if (demo) consigne = 'Quel gardien veux-tu jouer ? Les trois autres seront joués par l’ordinateur.'
  else if (liaison === 'connexion') consigne = 'Connexion au salon…'
  else if (liaison === 'perdue') consigne = 'Le serveur ne répond pas. Nouvelle tentative en cours…'
  else if (abandonnee) consigne = 'Une partie est restée en plan, et plus personne n’y joue. Reprends une place ou recommence à zéro.'
  else if (commencee) consigne = 'Une partie est en cours. Tu peux reprendre la place d’un joueur déconnecté.'
  else if (complet) consigne = 'Les quatre gardiens sont déjà choisis. Attends qu’une place se libère.'
  else if (moi && !monPret) consigne = 'Ton île est face à toi. Dis-nous quand tu es prêt.'
  else if (moi && prets < HEROS.length) consigne = `${prets} joueur${prets > 1 ? 's' : ''} sur 4 ${prets > 1 ? 'sont prêts' : 'est prêt'}. On attend les autres.`
  else if (moi) consigne = 'Tout le monde est prêt.'

  return (
    <div className="accueil" role="dialog" aria-modal="true" aria-labelledby="accueil-titre">
      <article className="feuillet">
        <header className="feuillet-tete">
          <h1 id="accueil-titre">L'Archipel</h1>
          <p className="feuillet-sous">Les Gardiens du Phare</p>
        </header>

        <p className="feuillet-texte">
          Le Grand Phare s'est éteint et la Brume recouvre l'Archipel. Chacun garde son île depuis son ordinateur, mais les indices de son énigme sont chez les autres. Parlez-vous, sans jamais montrer votre écran.
        </p>

        <h2>Les gardiens</h2>
        <ul className="salon">
          {HEROS.map((h) => {
            const place = demo ? null : places[h.id]
            const aMoi = !demo && moi === h.id
            const ouvert = demo || (liaison === 'ok' && (commencee ? Boolean(!moi && place && !place.present) : aMoi || !place))
            return (
              <li key={h.id}>
                <button
                  className={`salon-place${aMoi ? ' moi' : ''}`}
                  style={{ '--couleur': h.couleur } as React.CSSProperties}
                  disabled={!ouvert}
                  onClick={() => choisir(h.id)}
                  aria-pressed={aMoi}
                  title={aMoi ? 'Cliquer pour laisser ce gardien' : undefined}
                >
                  <span className="salon-pion" aria-hidden="true" />
                  <span className="salon-nom">
                    <strong>{h.nom}</strong> {h.titre}
                    <small>{h.ile}</small>
                  </span>
                  <span className={`salon-etat${place?.pret && !commencee ? ' pret' : ''}`}>{demo ? 'Jouer' : ouvert && commencee ? 'Reprendre' : etatPlace(place, aMoi, commencee)}</span>
                </button>
              </li>
            )
          })}
        </ul>

        <p className="salon-consigne" role="status">
          {consigne}
        </p>

        <footer className="feuillet-pied">
          {demo ? (
            <button className="salon-annuler" onClick={() => setDemo(false)}>
              Retour au salon
            </button>
          ) : moi && !commencee ? (
            <>
              <label className="feuillet-duree">
                Durée
                <select value={dureeMin} onChange={(e) => changerDuree(Number(e.target.value))}>
                  {DUREES.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </select>
              </label>
              <div className="salon-actions">
                {monPret && (
                  <button className="salon-annuler" onClick={() => annoncerPret(false)}>
                    Annuler
                  </button>
                )}
                {!monPret ? (
                  <button className="feuillet-lancer" onClick={() => annoncerPret(true)}>
                    Je suis prêt
                  </button>
                ) : (
                  <button className="feuillet-lancer" onClick={commencer} disabled={prets < HEROS.length}>
                    Commencer
                  </button>
                )}
              </div>
            </>
          ) : abandonnee ? (
            <button className="feuillet-lancer" onClick={demanderNouvellePartie}>
              Nouvelle partie
            </button>
          ) : null}
        </footer>
        {!demo && (
          <p className="feuillet-demo">
            Tu es seul ? <button onClick={() => setDemo(true)}>Jouer la démonstration</button> avec trois alliés joués par l'ordinateur.
          </p>
        )}
      </article>
    </div>
  )
}
