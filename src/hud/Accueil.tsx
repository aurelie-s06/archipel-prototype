import { HEROS, POUVOIRS } from '../data'
import { useJeu } from '../store'
import { useDemo } from './Demo'

const DUREES = [30, 40, 45, 60]

export default function Accueil() {
  const commencee = useJeu((e) => e.commencee)
  const statut = useJeu((e) => e.statut)
  const dureeMin = useJeu((e) => e.dureeMin)
  const changerDuree = useJeu((e) => e.changerDuree)
  const lancerPartie = useJeu((e) => e.lancerPartie)
  const lancerDemo = useDemo((e) => e.lancer)

  if (commencee || statut !== 'en-cours') return null

  return (
    <div className="accueil" role="dialog" aria-modal="true" aria-labelledby="accueil-titre">
      <article className="feuillet">
        <header className="feuillet-tete">
          <p className="feuillet-ref">Livret de règles · prototype</p>
          <h1 id="accueil-titre">L'Archipel</h1>
          <p className="feuillet-sous">Les Gardiens du Phare</p>
          <dl className="feuillet-infos">
            <div>
              <dt>Joueurs</dt>
              <dd>2 à 4</dd>
            </div>
            <div>
              <dt>Mode</dt>
              <dd>Coopératif</dd>
            </div>
            <div>
              <dt>Matériel</dt>
              <dd>Un téléphone chacun</dd>
            </div>
          </dl>
        </header>

        <p className="feuillet-texte">
          Le Grand Phare s'est éteint et la Brume recouvre l'Archipel. Chacun garde son île, mais les indices de son énigme sont chez les autres. Parlez-vous, sans jamais montrer votre écran.
        </p>

        <h2>Les gardiens</h2>
        <table className="feuillet-heros">
          <tbody>
            {HEROS.map((h) => (
              <tr key={h.id} style={{ '--couleur': h.couleur } as React.CSSProperties}>
                <td>
                  <span className="feuillet-pion" aria-hidden="true" />
                  {h.nom}
                </td>
                <td>{h.ile}</td>
                <td>{POUVOIRS[h.id].nom}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Déroulement</h2>
        <ol className="feuillet-etapes">
          <li>Tout le monde joue en même temps. Touchez votre figurine pour ouvrir votre longue-vue et résolvez l'énigme de votre île.</li>
          <li>La Brume bloque les chemins. Jouez votre carte pouvoir pour la dissiper : elle se retourne, et se redresse à votre prochaine énigme réussie.</li>
          <li>Toutes les 3 minutes, la marée de l'Ombre : un joueur tire une carte et pose lui-même un jeton Brume. Un héros recouvert est pris dans la brume.</li>
          <li>Après les quatre étapes, retrouvez-vous sur le Quai, encastrez les fragments et donnez le code du phare.</li>
        </ol>

        <footer className="feuillet-pied">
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
          <button className="feuillet-lancer" onClick={lancerPartie} autoFocus>
            Commencer la partie
          </button>
        </footer>
        <p className="feuillet-demo">
          Première découverte ?{' '}
          <button onClick={lancerDemo}>Regarder une partie de démonstration</button>, jouée automatiquement et commentée étape par étape.
        </p>
      </article>
    </div>
  )
}
