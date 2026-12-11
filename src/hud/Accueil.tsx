import { HEROS } from '../data'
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
                <td>{h.titre}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Déroulement</h2>
        <ol className="feuillet-etapes">
          <li>L'application montre où poser 4 jetons Brume : un lieu bloqué par île. Recopiez-la sur le plateau.</li>
          <li>Avant chaque étape, chaque joueur lance le dé pour sa longue-vue : pair, un bonus ; impair, un malus. Seules les cartes du chronomètre touchent toute l'équipe.</li>
          <li>Tout le monde joue en même temps. Touchez votre figurine pour ouvrir votre longue-vue ; chaque étape réussie vous donne une lettre : prenez sa carte dans la pile et gardez-la devant vous.</li>
          <li>Après les trois étapes, mettez vos 12 cartes lettres en commun et trouvez le mot qui les utilise toutes pour rallumer le phare.</li>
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
