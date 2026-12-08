import { useEffect } from 'react'
import { CARTES, CICATRICES, COULEURS_CARTES, ETAPES, HEROS, destinataireCarte, type HerosId } from '../data'
import { etapeDebloquee, herosEnAttente, peutLancer, useJeu } from '../store'
import { ENIGMES, INDICES, type Indice } from './contenu'
import type { ProprietesEnigme } from './commun'
import { Balance, Chaudron, Faisceau, Vannes } from './etape1'
import { Cicatrice } from './etape2'
import { Constellation, Cristaux, Dalles, Engrenages } from './etape3'
import { Anneaux, Inclinaison, Miroirs, Verrou } from './etape4'
import './longuevue.css'

const COMPOSANTS: Record<number, Partial<Record<HerosId, (p: ProprietesEnigme) => React.ReactNode>>> = {
  1: { ignis: Vannes, vespera: Chaudron, aria: Balance, sombrelune: Faisceau },
  3: { ignis: Engrenages, vespera: Cristaux, aria: Dalles, sombrelune: Constellation },
  4: { ignis: Anneaux, vespera: Inclinaison, aria: Miroirs, sombrelune: Verrou },
}

const ROMAINS = ['I', 'II', 'III', 'IV']

function herosDe(id: HerosId) {
  return HEROS.find((h) => h.id === id)!
}

function Cadenas() {
  return (
    <svg className="lv-cadenas" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
    </svg>
  )
}

function Indices({ heros, etape }: { heros: HerosId; etape: number }) {
  const resolues = useJeu((e) => e.resolues)
  const liste: Indice[] = [...INDICES[etape][heros]]
  if (etape === 4 && heros !== 'sombrelune') {
    liste.push({
      pour: 'sombrelune',
      texte: resolues[`${heros}-2`]
        ? `Dicte ton mot de lumière : ${CICATRICES[heros].mot}.`
        : 'Ton mot de lumière apparaîtra quand tu auras refermé ta cicatrice.',
    })
  }
  if (etape === 4 && heros === 'sombrelune') {
    liste.push({ pour: 'sombrelune', texte: 'Tes alliés vont te dicter leurs mots de lumière : note-les pour ouvrir ton verrou.' })
  }

  return (
    <ol className="lv-notes">
      {liste.map((indice, i) => {
        const allie = herosDe(indice.pour)
        return (
          <li key={i} style={{ '--couleur': allie.couleur } as React.CSSProperties}>
            <span className="lv-note-pour">{indice.pour === heros ? 'Note pour toi-même' : `À dire à ${allie.nom}`}</span>
            <p>{indice.texte}</p>
          </li>
        )
      })}
    </ol>
  )
}

function CartesEnMain({ heros }: { heros: HerosId }) {
  const main = CARTES.filter((c) => destinataireCarte(c) === heros)
  return (
    <ul className="lv-main">
      {main.map((c) => {
        const proprietaire = herosDe(c.heros)
        return (
          <li key={c.id} style={{ '--couleur': proprietaire.couleur } as React.CSSProperties}>
            <span className="lv-main-lettre">{c.lettre}</span>
            <div>
              <p className="lv-main-pour">
                Carte {COULEURS_CARTES[c.heros].toLowerCase()}, à lire à {proprietaire.nom}
              </p>
              <p className="lv-main-texte">« {c.texte} »</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Equipe({ etape }: { etape: number }) {
  const resolues = useJeu((e) => e.resolues)
  const attente = herosEnAttente(resolues, etape)

  return (
    <footer className="lv-equipe">
      <div className="lv-sceaux">
        {HEROS.map((h) => {
          const fait = resolues[`${h.id}-${etape}`]
          return (
            <span key={h.id} className={`lv-sceau-mini${fait ? ' fait' : ''}`} style={{ '--couleur': h.couleur } as React.CSSProperties} title={`${h.nom} : ${fait ? 'résolu' : 'en cours'}`}>
              {h.nom[0]}
            </span>
          )
        })}
      </div>
      {attente.length > 0 ? (
        <p>
          {etape < 4 ? `L'étape ${ROMAINS[etape]} s'ouvrira quand toute l'équipe aura résolu celle-ci.` : 'Le phare attend les quatre offrandes.'}{' '}
          <em>En attente : {attente.map((h) => h.nom).join(', ')}.</em>
        </p>
      ) : (
        <p>Toute l'équipe a terminé cette étape.</p>
      )}
    </footer>
  )
}

export default function LongueVue() {
  const ouverte = useJeu((e) => e.longueVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const etape = useJeu((e) => e.etape)
  const changerEtape = useJeu((e) => e.changerEtape)
  const resolues = useJeu((e) => e.resolues)
  const resoudre = useJeu((e) => e.resoudre)
  const enCours = useJeu((e) => e.statut === 'en-cours')
  const blocage = useJeu((e) => (e.longueVue ? peutLancer(e, e.longueVue).raison : ''))

  useEffect(() => {
    if (!ouverte) return
    const surTouche = (ev: KeyboardEvent) => ev.key === 'Escape' && ouvrir(null)
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [ouverte, ouvrir])

  if (!ouverte) return null
  const heros = herosDe(ouverte)
  const enigme = ENIGMES[etape][ouverte]
  const resolu = Boolean(resolues[`${ouverte}-${etape}`])
  const proprietes = { resolu, resoudre: () => resoudre(ouverte, etape) }
  const Composant = COMPOSANTS[etape]?.[ouverte]

  return (
    <div className="lv-fond" onPointerDown={(e) => e.target === e.currentTarget && ouvrir(null)}>
      <aside className="lv" style={{ '--couleur': heros.couleur } as React.CSSProperties} aria-label={`Longue-vue de ${heros.nom}`}>
        <header className="lv-entete">
          <span className="lv-sceau" aria-hidden="true">
            {heros.nom[0]}
          </span>
          <div className="lv-identite">
            <h2>{heros.nom}</h2>
            <p>
              {heros.titre} <span>·</span> {heros.ile}
            </p>
          </div>
          <nav className="lv-onglets" aria-label="Changer de héros">
            {HEROS.map((h) => (
              <button
                key={h.id}
                className={`lv-onglet${h.id === ouverte ? ' actif' : ''}`}
                style={{ '--couleur': h.couleur } as React.CSSProperties}
                onClick={() => ouvrir(h.id)}
                aria-pressed={h.id === ouverte}
              >
                <span className="lv-onglet-pastille" aria-hidden="true">
                  {h.nom[0]}
                </span>
                {h.nom}
              </button>
            ))}
          </nav>
          <button className="lv-fermer" onClick={() => ouvrir(null)} aria-label="Refermer la longue-vue">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <nav className="lv-chapitres" aria-label="Étapes">
          {ETAPES.map((et) => {
            const ouverteEtape = etapeDebloquee(resolues, et.numero)
            return (
              <button
                key={et.numero}
                className={`lv-chapitre${et.numero === etape ? ' actif' : ''}${resolues[`${ouverte}-${et.numero}`] ? ' fait' : ''}`}
                onClick={() => changerEtape(et.numero)}
                disabled={!enCours || !ouverteEtape}
                title={ouverteEtape ? et.titre : `Verrouillée tant que les 4 héros n'ont pas terminé l'étape ${ROMAINS[et.numero - 2]}`}
              >
                <span className="lv-chapitre-num">{ouverteEtape ? ROMAINS[et.numero - 1] : <Cadenas />}</span>
                <span className="lv-chapitre-titre">{et.titre}</span>
              </button>
            )
          })}
        </nav>

        <div className="lv-pages">
          <section className="lv-page">
            <p className="lv-rubrique">Ton énigme</p>
            <h3>{enigme.titre}</h3>
            <p className="lv-consigne">{enigme.consigne}</p>
            <div className="lv-plateau">
              {!resolu && blocage ? (
                <div className="lv-bloque">
                  <p className="lv-bloque-titre">La brume voile encore ce lieu.</p>
                  <p>{blocage}</p>
                  <p className="lv-petit">Si la brume te barre la route, Sombrelune peut te prêter sa vision pour lancer l'énigme quand même.</p>
                </div>
              ) : etape === 2 ? (
                <Cicatrice key={`${ouverte}-2`} heros={ouverte} {...proprietes} />
              ) : (
                Composant && <Composant key={`${ouverte}-${etape}`} {...proprietes} />
              )}
            </div>
            <Equipe etape={etape} />
          </section>

          <section className="lv-page lv-page-carnet">
            {etape === 2 ? (
              <>
                <p className="lv-rubrique">Tes cartes en main</p>
                <h3>À lire à voix haute</h3>
                <p className="lv-consigne">Chaque carte appartient à un allié. Lis-la-lui sans jamais montrer ton écran.</p>
                <CartesEnMain heros={ouverte} />
              </>
            ) : (
              <>
                <p className="lv-rubrique">Carnet de bord</p>
                <h3>Ce que tu vois sur ton île</h3>
                <p className="lv-consigne">Ces indices ne servent pas à toi : décris-les à tes alliés.</p>
                <Indices heros={ouverte} etape={etape} />
              </>
            )}
          </section>
        </div>
      </aside>
    </div>
  )
}
