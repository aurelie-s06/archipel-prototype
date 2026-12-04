import { CICATRICES, type HerosId, type Lettre } from '../data'
import { useJeu } from '../store'
import { Message, Reussite, useRetour, type ProprietesEnigme } from './commun'

export function Cicatrice({ heros, resolu, resoudre }: ProprietesEnigme & { heros: HerosId }) {
  const erreurCarte = useJeu((e) => e.erreurCarte)
  const enCours = useJeu((e) => e.statut === 'en-cours')
  const [retour, setRetour] = useRetour()
  const cicatrice = CICATRICES[heros]

  function scanner(lettre: Lettre) {
    if (lettre === cicatrice.vraie) return resoudre()
    if (enCours) erreurCarte()
    setRetour({ type: 'erreur', texte: `La carte ${lettre} était fausse : la brume s'épaissit sur le Quai du Phare.` })
  }

  return (
    <div className="lv-enigme">
      <blockquote className={`lv-phrase${resolu ? ' guerie' : ''}`}>« {cicatrice.phrase} »</blockquote>
      {resolu ? (
        <Reussite texte="La cicatrice se referme.">
          <p className="lv-mot">
            Ton mot de lumière : <strong>{cicatrice.mot}</strong>
          </p>
          <p className="lv-petit">Retiens-le : Sombrelune en aura besoin pour le verrou final.</p>
        </Reussite>
      ) : (
        <>
          <p className="lv-petit">Scanner la carte (simulé) : saisis sa lettre.</p>
          <div className="lv-lettres">
            {(['A', 'B', 'C'] as Lettre[]).map((l) => (
              <button key={l} className="lv-lettre" onClick={() => scanner(l)}>
                {l}
              </button>
            ))}
          </div>
        </>
      )}
      <Message retour={retour} />
    </div>
  )
}
