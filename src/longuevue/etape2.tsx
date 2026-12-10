import { CICATRICES, COULEURS_CARTES, HEROS, type HerosId } from '../data'
import { Reussite, type ProprietesEnigme } from './commun'

export function Cicatrice({ heros, resolu }: ProprietesEnigme & { heros: HerosId }) {
  const cicatrice = CICATRICES[heros]
  const allies = HEROS.filter((h) => h.id !== heros)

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
        <ol className="lv-scan">
          <li>
            {allies.map((h) => h.nom).join(', ')} ont chacun une carte {COULEURS_CARTES[heros].toLowerCase()} devant eux, face cachée.
          </li>
          <li>Ils la retournent sur la table et te la lisent à voix haute.</li>
          <li>Scanne celle qui guérit ta phrase. Attention : une fausse carte fait monter la brume.</li>
        </ol>
      )}
    </div>
  )
}
