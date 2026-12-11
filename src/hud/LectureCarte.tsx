import { useEffect } from 'react'
import { CARTES, COULEURS_CARTES, HEROS, OBJETS_MANQUANTS, destinataireCarte, lettreDe } from '../data'
import { useJeu } from '../store'

export default function LectureCarte() {
  const id = useJeu((e) => e.carteLue)
  const recto = useJeu((e) => (e.carteLue ? e.cartes[e.carteLue]?.recto : false))
  const retour = useJeu((e) => e.retourScan)
  const etape = useJeu((e) => e.etape)
  const statut = useJeu((e) => e.statut)
  const resolues = useJeu((e) => e.resolues)
  const tirage = useJeu((e) => Boolean(e.tirage))
  const fermer = useJeu((e) => e.fermerCarte)
  const scanner = useJeu((e) => e.scannerCarte)
  const retourner = useJeu((e) => e.retournerCarte)

  useEffect(() => {
    if (!id) return
    const touche = (ev: KeyboardEvent) => ev.key === 'Escape' && fermer()
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [id, fermer])

  if (!id) return null
  const carte = CARTES.find((c) => c.id === id)
  if (!carte) return null
  const proprietaire = HEROS.find((h) => h.id === carte.heros)!
  const lecteur = HEROS.find((h) => h.id === destinataireCarte(carte))!
  const scannable = statut === 'en-cours' && etape === 2 && !resolues[`${carte.heros}-2`] && recto && !tirage

  return (
    <div className="lecture-fond" onPointerDown={(e) => e.target === e.currentTarget && fermer()}>
      <article className="lecture" style={{ '--couleur': proprietaire.couleur } as React.CSSProperties} aria-label={`Carte vérité ${carte.lettre}`}>
        <span className="lecture-lettre">{carte.lettre}</span>
        <p className="lecture-type">
          Carte vérité · {COULEURS_CARTES[carte.heros].toLowerCase()}, pour {proprietaire.nom}
        </p>
        {recto || retour ? <p className="lecture-texte lecture-poeme">{carte.texte}</p> : <p className="lecture-texte lecture-cachee">Carte face cachée.</p>}
        <p className="lecture-qui">Devant {lecteur.nom}, qui la lit à voix haute.</p>

        {retour?.id === id &&
          (retour.juste ? (
            <p className="lecture-retour juste">
              C'est bien le poème du {OBJETS_MANQUANTS[carte.heros].nom.slice(3)} : {proprietaire.nom} reçoit la lettre <strong>{lettreDe(carte.heros, 2)}</strong>  : {proprietaire.nom} prend la carte {lettreDe(carte.heros, 2)} dans la pile et la garde devant son île. La carte vérité reste face visible devant son île.
            </p>
          ) : (
            <p className="lecture-retour faux">Fausse carte : l'Ombre tire un malus. La carte est retournée face cachée.</p>
          ))}

        <div className="lecture-boutons">
          {scannable && (
            <button className="lecture-principal" onClick={() => scanner(id)}>
              {proprietaire.nom} scanne cette carte
            </button>
          )}
          {recto && !retour?.juste && (
            <button
              onClick={() => {
                retourner(id)
                fermer()
              }}
            >
              Retourner face cachée
            </button>
          )}
          <button onClick={fermer}>Fermer</button>
        </div>
      </article>
    </div>
  )
}
