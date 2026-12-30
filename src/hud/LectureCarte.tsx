import { useEffect } from 'react'
import { CARTES, COULEURS_CARTES, HEROS, OBJETS_MANQUANTS, destinataireCarte, lettreDe } from '../data'
import { useMoi } from '../reseau'
import { cleDit, dire, useSolo } from '../solo'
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

  const moi = useMoi()
  const solo = useSolo((e) => e.moi !== null)
  const dits = useSolo((e) => e.dits)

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
  const lisible = recto || (moi !== null && moi === lecteur.id)
  const scannable = statut === 'en-cours' && etape === 2 && !resolues[`${carte.heros}-2`] && (moi === null ? recto : moi === carte.heros) && !tirage

  return (
    <div className="lecture-fond" onPointerDown={(e) => e.target === e.currentTarget && fermer()}>
      <article className="lecture" style={{ '--couleur': proprietaire.couleur } as React.CSSProperties} aria-label={`Carte vérité ${carte.lettre}`}>
        <span className="lecture-lettre">{carte.lettre}</span>
        <p className="lecture-type">
          Carte vérité · {COULEURS_CARTES[carte.heros].toLowerCase()}, pour {proprietaire.nom}
        </p>
        {lisible || (retour && moi === null) ? <p className="lecture-texte lecture-poeme">{carte.texte}</p> : <p className="lecture-texte lecture-cachee">{moi === null ? 'Carte face cachée.' : `${lecteur.nom} a ce poème sous les yeux. Demande-lui de te le lire.`}</p>}
        {(moi === null || moi === lecteur.id) && <p className="lecture-qui">{moi === lecteur.id ? `Lis ce poème à voix haute à ${proprietaire.nom}.` : `Devant ${lecteur.nom}, qui la lit à voix haute.`}</p>}

        {retour?.id === id &&
          (retour.juste ? (
            <p className="lecture-retour juste">
              C'est bien le poème du {OBJETS_MANQUANTS[carte.heros].nom.slice(3)} : {proprietaire.nom} reçoit la lettre <strong>{lettreDe(carte.heros, 2)}</strong>. La carte vérité reste face visible devant son île.
            </p>
          ) : (
            <p className="lecture-retour faux">Ce n'est pas le bon poème : l'Ombre tire un malus.</p>
          ))}

        <div className="lecture-boutons">
          {solo && moi === lecteur.id && !recto && !dits[cleDit(2, carte.heros)] && (
            <button
              className="lecture-principal"
              onClick={() => {
                dire(carte.heros)
                fermer()
              }}
            >
              Lire à voix haute
            </button>
          )}
          {scannable && (
            <button className="lecture-principal" onClick={() => scanner(id)}>
              {moi === null ? `${proprietaire.nom} choisit cette carte` : 'Choisir cette carte'}
            </button>
          )}
          {moi === null && recto && !retour?.juste && (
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
