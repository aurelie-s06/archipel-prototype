import { BRUME_MAX, HEROS } from '../data'
import { EMPLACEMENTS } from '../plateau'
import { totalBrume, useJeu } from '../store'

function Resultat() {
  const resultat = useJeu((e) => e.resultat)
  const roule = useJeu((e) => e.de.roule)
  if (roule) return <p className="note">Le dé roule…</p>
  if (!resultat) return null

  if (resultat.type === 'ombre') {
    const n = resultat.lieux.length
    return (
      <div className="resultat resultat-malus">
        <p className="resultat-type">Tour de l'Ombre · dé {resultat.face}</p>
        <p className="resultat-titre">
          {n} brume{n > 1 ? 's' : ''} tombe{n > 1 ? 'nt' : ''} sur :
        </p>
        <ul className="lieux">
          {resultat.lieux.map((id) => {
            const heros = HEROS.find((h) => h.id === EMPLACEMENTS[id].ile)
            return (
              <li key={id} style={{ '--couleur': heros?.couleur } as React.CSSProperties}>
                <span className="pastille" />
                {EMPLACEMENTS[id].nom}
              </li>
            )
          })}
        </ul>
        {resultat.protegee && <p className="note">{HEROS.find((h) => h.id === resultat.protegee)?.ile} était protégée.</p>}
      </div>
    )
  }

  return (
    <div className={`resultat ${resultat.bonus ? 'resultat-bonus' : 'resultat-malus'}`}>
      <p className="resultat-type">
        {resultat.bonus ? 'Bonus' : 'Malus'} · dé {resultat.face}
      </p>
      <p className="resultat-titre">{resultat.carte.titre}</p>
      <p>{resultat.carte.texte}</p>
      {resultat.carte.effet?.minutes && <p className="note">Appliqué au chronomètre.</p>}
      {resultat.lieux.length > 0 && <p className="note">Brume posée sur : {resultat.lieux.map((id) => EMPLACEMENTS[id].nom).join(', ')}.</p>}
    </div>
  )
}

function ChoixEnCours() {
  const choix = useJeu((e) => e.choix)
  const choisirBouclier = useJeu((e) => e.choisirBouclier)
  const passerChoix = useJeu((e) => e.passerChoix)
  if (!choix) return null

  return (
    <div className="choix">
      {choix.type === 'cristal' ? (
        <p>Clique sur une pile de brume (anneau vert) pour retirer jusqu'à {choix.restant} jetons.</p>
      ) : (
        <>
          <p>Quelle île protéger au prochain tour de l'Ombre ?</p>
          <div className="rangee rangee-wrap">
            {HEROS.map((h) => (
              <button key={h.id} className="bouton-ile" style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => choisirBouclier(h.id)}>
                {h.ile}
              </button>
            ))}
          </div>
        </>
      )}
      <button className="discret petit" onClick={passerChoix}>
        Passer
      </button>
    </div>
  )
}

export default function PanneauDe() {
  const brume = useJeu((e) => totalBrume(e.jetons))
  const lancerDe = useJeu((e) => e.lancerDe)
  const roule = useJeu((e) => e.de.roule)
  const enCours = useJeu((e) => e.statut === 'en-cours')
  const choix = useJeu((e) => e.choix)
  const bouclier = useJeu((e) => e.bouclier)
  const journal = useJeu((e) => e.journal)
  const bloque = !enCours || roule || choix !== null
  const alerte = enCours && brume >= BRUME_MAX - 3

  return (
    <section className="panneau panneau-de">
      <div className="brume-ligne">
        <h2>Brume</h2>
        <p className={`brume-valeur${alerte ? ' alerte' : ''}`}>
          {brume}
          <small> / {BRUME_MAX}</small>
        </p>
      </div>
      <div className="jauge" aria-hidden="true">
        {Array.from({ length: BRUME_MAX }, (_, i) => (
          <span key={i} className={i < brume ? 'plein' : ''} />
        ))}
      </div>
      {bouclier && <p className="note">Bouclier sur {HEROS.find((h) => h.id === bouclier)?.ile} pour le prochain tour de l'Ombre.</p>}

      <h2 className="intertitre">Le dé</h2>
      <div className="rangee">
        <button className="bouton-ombre" onClick={() => lancerDe('ombre')} disabled={bloque}>
          Tour de l'Ombre
        </button>
        <button onClick={() => lancerDe('evenement')} disabled={bloque}>
          Événement du dé
        </button>
      </div>
      <Resultat />
      <ChoixEnCours />

      <details className="journal-bloc">
        <summary>Journal ({journal.length})</summary>
        {journal.length === 0 ? (
          <p className="note">Rien pour l'instant.</p>
        ) : (
          <ol className="journal">
            {journal.map((j) => (
              <li key={j.id} className={`journal-${j.type}`}>
                <span className="journal-chrono">{j.chrono}</span>
                <span>{j.texte}</span>
              </li>
            ))}
          </ol>
        )}
      </details>
    </section>
  )
}
