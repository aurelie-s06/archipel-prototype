import { CARTES, CICATRICES, COULEURS_CARTES, ETAPES, HEROS, destinataireCarte, type HerosId } from '../data'
import { useJeu } from '../store'
import { ENIGMES, INDICES, type Indice } from './contenu'
import type { ProprietesEnigme } from './commun'
import { Balance, Chaudron, Faisceau, Vannes } from './etape1'
import { Cicatrice } from './etape2'
import { Constellation, Cristaux, Dalles, Engrenages } from './etape3'
import { Anneaux, Inclinaison, Miroirs, Verrou } from './etape4'

const COMPOSANTS: Record<number, Partial<Record<HerosId, (p: ProprietesEnigme) => React.ReactNode>>> = {
  1: { ignis: Vannes, vespera: Chaudron, aria: Balance, sombrelune: Faisceau },
  3: { ignis: Engrenages, vespera: Cristaux, aria: Dalles, sombrelune: Constellation },
  4: { ignis: Anneaux, vespera: Inclinaison, aria: Miroirs, sombrelune: Verrou },
}

function herosDe(id: HerosId) {
  return HEROS.find((h) => h.id === id)!
}

function Indices({ heros, etape }: { heros: HerosId; etape: number }) {
  const resolues = useJeu((e) => e.resolues)
  const liste: Indice[] = [...INDICES[etape][heros]]
  if (etape === 4 && heros !== 'sombrelune') {
    liste.push({
      pour: 'sombrelune',
      texte: resolues[`${heros}-2`]
        ? `Dicte ton mot de lumière : ${CICATRICES[heros].mot}.`
        : 'Ton mot de lumière apparaîtra quand tu auras refermé ta cicatrice (étape 2).',
    })
  }
  if (etape === 4 && heros === 'sombrelune') {
    liste.push({ pour: 'sombrelune', texte: 'Pour ton verrou : regarde les fragments encastrés au pied du phare, sur le plateau.' })
  }

  return (
    <ul className="lv-indices">
      {liste.map((indice, i) => {
        const allie = herosDe(indice.pour)
        return (
          <li key={i} style={{ '--couleur': allie.couleur } as React.CSSProperties}>
            <span className="lv-indice-pour">{indice.pour === heros ? 'Pour toi' : `Pour ${allie.nom}`}</span>
            {indice.texte}
          </li>
        )
      })}
    </ul>
  )
}

function CartesEnMain({ heros }: { heros: HerosId }) {
  const main = CARTES.filter((c) => destinataireCarte(c) === heros)
  return (
    <ul className="lv-cartes">
      {main.map((c) => {
        const proprietaire = herosDe(c.heros)
        return (
          <li key={c.id} style={{ '--couleur': proprietaire.couleur } as React.CSSProperties}>
            <span className="lv-carte-entete">
              <span className="lv-carte-lettre">{c.lettre}</span>
              Carte {COULEURS_CARTES[c.heros].toLowerCase()} · à lire à {proprietaire.nom}
            </span>
            <p>« {c.texte} »</p>
          </li>
        )
      })}
    </ul>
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

  if (!ouverte) return null
  const heros = herosDe(ouverte)
  const enigme = ENIGMES[etape][ouverte]
  const resolu = Boolean(resolues[`${ouverte}-${etape}`])
  const proprietes = { resolu, resoudre: () => resoudre(ouverte, etape) }
  const Composant = COMPOSANTS[etape]?.[ouverte]
  const equipeFinie = HEROS.every((h) => resolues[`${h.id}-${etape}`])

  return (
    <aside className="lv" style={{ '--couleur': heros.couleur } as React.CSSProperties} aria-label={`Longue-vue de ${heros.nom}`}>
      <div className="lv-encoche" />
      <header className="lv-entete">
        <div>
          <p className="lv-ile">{heros.ile}</p>
          <h2>{heros.nom}</h2>
          <p className="lv-titre-heros">{heros.titre}</p>
        </div>
        <button className="lv-fermer" onClick={() => ouvrir(null)} aria-label="Fermer la longue-vue">
          ×
        </button>
      </header>

      <nav className="lv-heros" aria-label="Changer de héros">
        {HEROS.map((h) => (
          <button
            key={h.id}
            className={h.id === ouverte ? 'actif' : ''}
            style={{ '--couleur': h.couleur } as React.CSSProperties}
            onClick={() => ouvrir(h.id)}
            title={h.nom}
          >
            {h.nom}
          </button>
        ))}
      </nav>

      <nav className="lv-etapes" aria-label="Étape">
        {ETAPES.map((et) => (
          <button
            key={et.numero}
            className={`${et.numero === etape ? 'actif' : ''}${resolues[`${ouverte}-${et.numero}`] ? ' fait' : ''}`}
            onClick={() => changerEtape(et.numero)}
            disabled={!enCours}
            title={et.titre}
          >
            {et.numero}
          </button>
        ))}
      </nav>

      <div className="lv-defilement">
        <section className="lv-section">
          <p className="lv-surtitre">Ton énigme · étape {etape}</p>
          <h3>{enigme.titre}</h3>
          <p className="lv-consigne">{enigme.consigne}</p>
          {etape === 2 ? <Cicatrice key={`${ouverte}-2`} heros={ouverte} {...proprietes} /> : Composant && <Composant key={`${ouverte}-${etape}`} {...proprietes} />}
          {equipeFinie && etape < 4 && (
            <div className="lv-equipe">
              <p>Toute l'équipe a terminé l'étape {etape}.</p>
              <button className="principal" onClick={() => changerEtape(etape + 1)} disabled={!enCours}>
                Passer à l'étape {etape + 1}
              </button>
            </div>
          )}
        </section>

        {etape === 2 ? (
          <section className="lv-section">
            <p className="lv-surtitre">Tes cartes en main</p>
            <p className="lv-consigne">Lis chaque carte à voix haute au héros de sa couleur, sans montrer ton écran.</p>
            <CartesEnMain heros={ouverte} />
          </section>
        ) : (
          <section className="lv-section">
            <p className="lv-surtitre">Ce que tu vois sur ton île</p>
            <Indices heros={ouverte} etape={etape} />
          </section>
        )}
      </div>
    </aside>
  )
}
