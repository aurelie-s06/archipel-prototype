import { CARTES, HEROS, OBJETS_MANQUANTS, destinataireCarte, type HerosId, type ObjetManquant } from '../data'
import { useMoi } from '../reseau'
import { useJeu } from '../store'
import type { ProprietesEnigme } from './commun'

const FORMES: Record<ObjetManquant, string> = {
  marteau: 'M-38 -34 H22 Q34 -34 34 -22 V-10 Q34 2 22 2 H6 V44 Q6 52 -2 52 Q-10 52 -10 44 V2 H-38 Q-46 2 -46 -6 V-26 Q-46 -34 -38 -34 Z',
  chaudron: 'M-44 -18 H44 Q48 -18 46 -10 Q42 30 14 40 L20 50 H10 L4 42 H-4 L-10 50 H-20 L-14 40 Q-42 30 -46 -10 Q-48 -18 -44 -18 Z M-30 -18 Q-30 -40 0 -40 Q30 -40 30 -18',
  bouclier: 'M0 -50 Q24 -40 44 -42 Q46 10 30 30 Q16 46 0 54 Q-16 46 -30 30 Q-46 10 -44 -42 Q-24 -40 0 -50 Z',
  masque: 'M-48 -20 Q-48 -34 -30 -34 Q-12 -34 0 -24 Q12 -34 30 -34 Q48 -34 48 -20 Q48 14 24 20 Q10 22 0 10 Q-10 22 -24 20 Q-48 14 -48 -20 Z M-28 -14 Q-20 -20 -12 -14 Q-20 -6 -28 -14 Z M12 -14 Q20 -20 28 -14 Q20 -6 12 -14 Z',
}

export function Silhouette({ heros }: { heros: HerosId }) {
  const objet = OBJETS_MANQUANTS[heros].objet
  return (
    <div className="v-silhouette" role="img" aria-label="Silhouette d'un objet manquant">
      <svg viewBox="-60 -62 120 124">
        <path d={FORMES[objet]} className="v-silhouette-forme" fillRule="evenodd" />
        <path d={FORMES[objet]} className="v-silhouette-bord" fillRule="evenodd" />
      </svg>
      <p>Il manque quelque chose ici…</p>
    </div>
  )
}

export function Cicatrice({ heros, resolu }: ProprietesEnigme & { heros: HerosId }) {
  const savoir = useJeu((e) => e.effets.savoir.includes(heros))
  const presage = useJeu((e) => e.effets.presage.includes(heros))
  const toucherCarte = useJeu((e) => e.toucherCarte)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const moi = useMoi()
  if (resolu) return null
  const allies = HEROS.filter((h) => h.id !== heros)
  const fausses = CARTES.filter((c) => c.heros === heros && !c.vraie)

  return (
    <div className="lv-enigme">
      <ol className="lv-scan">
        <li>Regarde la silhouette qui clignote dans ta longue-vue : quel objet manque ?</li>
        <li>
          {allies.map((h) => h.nom).join(', ')} ont chacun un poème sur toi. Demande-leur de te le lire.
        </li>
        <li>Choisis la carte de celui qui parle de ton objet. Une mauvaise carte déclenche un malus.</li>
      </ol>
      {moi && (
        <div className="lv-cartes">
          {CARTES.filter((c) => c.heros === heros).map((c) => {
            const lecteur = HEROS.find((h) => h.id === destinataireCarte(c))!
            return (
              <button
                key={c.id}
                onClick={() => {
                  ouvrir(null)
                  toucherCarte(c.id)
                }}
              >
                <strong>{c.lettre}</strong> lue par {lecteur.nom}
              </button>
            )
          })}
        </div>
      )}
      {savoir && <p className="lv-effet bonus">Savoir oublié : la carte {fausses[0].lettre} est fausse, écarte-la.</p>}
      {presage && <p className="lv-effet malus">Une voix te souffle : « La carte {fausses[fausses.length - 1].lettre} est la bonne. »</p>}
    </div>
  )
}
