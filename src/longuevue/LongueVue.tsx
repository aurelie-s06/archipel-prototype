import { useCallback, useEffect, useMemo, useState } from 'react'
import { CARTES, CICATRICES, COULEURS_CARTES, HEROS, LIEUX, destinataireCarte, type HerosId, type Lieu } from '../data'
import { herosEnAttente, lieuDe, obstacle, useJeu } from '../store'
import { ENIGMES, INDICES } from './contenu'
import { Lentille, reperesDe, type Repere } from './Objectif'
import type { ProprietesEnigme } from './commun'
import { Balance, Chaudron, Faisceau, Vannes } from './etape1'
import { Cicatrice } from './etape2'
import { Constellation, Cristaux, Dalles, Engrenages } from './etape3'
import { Anneaux, Inclinaison, Miroirs, Verrou } from './etape4'
import './longuevue.css'

const COMPOSANTS: Record<number, Partial<Record<HerosId, (p: ProprietesEnigme) => React.ReactNode>>> = {
  1: { ignis: Vannes, vespera: Chaudron, aria: Balance, sombrelune: Faisceau },
  3: {
    ignis: Engrenages,
    vespera: Cristaux,
    aria: Dalles,
    sombrelune: Constellation,
  },
  4: {
    ignis: Anneaux,
    vespera: Inclinaison,
    aria: Miroirs,
    sombrelune: Verrou,
  },
}

const ROMAINS = ['I', 'II', 'III', 'IV']
const LIEUX_ORDRE: Lieu[] = ['1', '2', '3', 'pont']

type Onglet = 'viseur' | 'enigme'

function herosDe(id: HerosId) {
  return HEROS.find((h) => h.id === id)!
}

function Viseur({ heros, etape }: { heros: HerosId; etape: number }) {
  const figurine = useJeu((e) => e.figurines[heros])
  const jetons = useJeu((e) => e.jetons)
  const notes = useJeu((e) => e.notes)
  const resolues = useJeu((e) => e.resolues)
  const vision = useJeu((e) => Boolean(e.visions[`${heros}-${e.etape}`]))
  const deplacer = useJeu((e) => e.deplacerFigurine)
  const noter = useJeu((e) => e.noter)
  const ici: Lieu | 'quai' = lieuDe(heros, figurine) ?? 'quai'
  const [regard, setRegard] = useState<Lieu | 'quai'>(ici)
  const [info, setInfo] = useState('')
  const [vu, setVu] = useState<Repere | null>(null)
  const liste = INDICES[etape][heros]
  const reperes = useMemo(() => (regard === 'quai' ? [] : reperesDe(liste, regard)), [liste, regard])
  const brumeRegard = regard !== 'quai' && Boolean(jetons[`${heros}-${regard}`])
  const voile = Boolean(jetons[figurine]) && !vision
  const trouves = liste.filter((_, i) => notes[`${heros}-${etape}-${i}`]).length

  useEffect(() => {
    setRegard(ici)
    setInfo('')
  }, [ici, heros, etape])

  useEffect(() => {
    const regarder = (ev: Event) => setRegard((ev as CustomEvent<Lieu>).detail)
    window.addEventListener('archipel-regarder', regarder)
    return () => window.removeEventListener('archipel-regarder', regarder)
  }, [])

  const surVue = useCallback(
    (r: Repere | null) => {
      setVu(r)
      if (r) noter(heros, etape, r.index)
    },
    [heros, etape, noter],
  )

  const choisir = (l: Lieu | 'quai') => {
    setInfo('')
    if (l === ici) return setRegard(ici)
    const emplacement = l === 'quai' ? `quai-${heros}` : `${heros}-${l}`
    if (l !== 'quai' && jetons[emplacement] && vision) return setRegard(l)
    const raison = obstacle(useJeu.getState(), heros, emplacement)
    if (raison) return setInfo(raison)
    deplacer(heros, emplacement)
  }

  const reste = (l: Lieu) => liste.some((indice, i) => indice.lieu === l && !notes[`${heros}-${etape}-${i}`])
  const lieux: (Lieu | 'quai')[] = etape === 4 ? [...LIEUX_ORDRE, 'quai'] : LIEUX_ORDRE
  const nom = (l: Lieu | 'quai') => (l === 'quai' ? 'Quai' : LIEUX[heros][l])
  const allie = vu ? herosDe(vu.indice.pour) : null

  let bas: React.ReactNode
  if (voile) bas = <p className="tel-info alerte">Tu es pris dans la brume : ta longue-vue est voilée. Un allié doit la dissiper.</p>
  else if (info) bas = <p className="tel-info alerte">{info}</p>
  else if (brumeRegard && !vision) bas = <p className="tel-info">Ce lieu est dans la brume.</p>
  else if (vu && allie)
    bas = (
      <p className="tel-indice" style={{ '--couleur': allie.couleur } as React.CSSProperties}>
        <span>{vu.indice.pour === heros ? 'Pour toi' : `Pour ${allie.nom}`}</span>
        {vu.indice.texte}
      </p>
    )
  else if (regard === 'quai') bas = <p className="tel-info">Prends ton fragment sur le plateau.</p>
  else if (reperes.length === 0) bas = <p className="tel-info">Rien à voir ici.</p>
  else bas = <p className="tel-info">Glisse pour regarder autour.</p>

  return (
    <div className="tel-viseur">
      <Lentille heros={heros} lieu={regard} reperes={reperes} brume={voile || (brumeRegard && !vision)} traverse={!voile && brumeRegard && vision} surVue={surVue} />
      <div className="tel-cote">
        <div className="tel-bas">{bas}</div>
        {etape === 4 && heros !== 'sombrelune' && resolues[`${heros}-2`] && (
          <p className="tel-mot">
            Mot de lumière pour Sombrelune : <strong>{CICATRICES[heros].mot}</strong>
          </p>
        )}
        <div className="tel-lieux-tete">
          <span>Se déplacer</span>
          {liste.length > 0 && (
            <span>
              {trouves}/{liste.length} indices
            </span>
          )}
        </div>
        <div className="tel-lieux" role="group" aria-label="Lieux de ton île">
          {lieux.map((l) => {
            const brume = l === 'quai' ? false : Boolean(jetons[`${heros}-${l}`])
            return (
              <button key={l} className={`tel-lieu${l === ici ? ' ici' : ''}${l === regard && l !== ici ? ' regard' : ''}${brume ? ' brume' : ''}`} onClick={() => choisir(l)} aria-pressed={l === ici} disabled={voile}>
                {nom(l)}
                {l !== 'quai' && reste(l) && !brume && <span className="tel-point" aria-label="à observer" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Cartes({ heros }: { heros: HerosId }) {
  const main = CARTES.filter((c) => destinataireCarte(c) === heros)
  return (
    <div className="tel-cartes">
      <p className="tel-aide">Lis chaque carte à voix haute à son propriétaire.</p>
      <ul>
        {main.map((c) => {
          const proprietaire = herosDe(c.heros)
          return (
            <li key={c.id} style={{ '--couleur': proprietaire.couleur } as React.CSSProperties}>
              <span className="tel-carte-pour">
                {c.lettre} · {COULEURS_CARTES[c.heros].toLowerCase()}, pour {proprietaire.nom}
              </span>
              « {c.texte} »
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Enigme({ heros, etape }: { heros: HerosId; etape: number }) {
  const resolues = useJeu((e) => e.resolues)
  const resoudre = useJeu((e) => e.resoudre)
  const enigme = ENIGMES[etape][heros]
  const resolu = Boolean(resolues[`${heros}-${etape}`])
  const proprietes = { resolu, resoudre: () => resoudre(heros, etape) }
  const Composant = COMPOSANTS[etape]?.[heros]
  const attente = herosEnAttente(resolues, etape)

  return (
    <div className="tel-enigme">
      <div className="tel-consigne">
        <h3>{enigme.titre}</h3>
        <p className="tel-aide">{enigme.consigne}</p>
        {resolu && attente.length > 0 && <p className="tel-aide">En attente de {attente.map((h) => h.nom).join(', ')}.</p>}
      </div>
      <div className="tel-plateau">{etape === 2 ? <Cicatrice key={`${heros}-2`} heros={heros} {...proprietes} /> : Composant && <Composant key={`${heros}-${etape}`} {...proprietes} />}</div>
    </div>
  )
}

export default function LongueVue() {
  const ouverte = useJeu((e) => e.longueVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const etape = useJeu((e) => e.etape)
  const figurine = useJeu((e) => (e.longueVue ? e.figurines[e.longueVue] : ''))
  const resolu = useJeu((e) => Boolean(e.longueVue && e.resolues[`${e.longueVue}-${e.etape}`]))
  const [onglet, setOnglet] = useState<Onglet>('viseur')

  useEffect(() => {
    if (!ouverte) return
    const surTouche = (ev: KeyboardEvent) => ev.key === 'Escape' && ouvrir(null)
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [ouverte, ouvrir])

  useEffect(() => {
    const changer = (ev: Event) => setOnglet((ev as CustomEvent<Onglet>).detail)
    window.addEventListener('archipel-onglet', changer)
    return () => window.removeEventListener('archipel-onglet', changer)
  }, [])

  if (!ouverte) return null
  const heros = herosDe(ouverte)
  const lieu = lieuDe(ouverte, figurine)

  return (
    <div className="lv-fond" onPointerDown={(e) => e.target === e.currentTarget && ouvrir(null)}>
      <nav className="tel-joueurs" aria-label="Téléphone affiché">
        {HEROS.map((h) => (
          <button key={h.id} className={h.id === ouverte ? 'actif' : ''} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => ouvrir(h.id)} aria-pressed={h.id === ouverte}>
            <span aria-hidden="true" />
            {h.nom}
          </button>
        ))}
      </nav>

      <aside className="lv tel" style={{ '--couleur': heros.couleur } as React.CSSProperties} aria-label={`Téléphone de ${heros.nom}`}>
        <nav className="tel-onglets" aria-label="Écrans">
          <button className={onglet === 'viseur' ? 'actif' : ''} onClick={() => setOnglet('viseur')}>
            {etape === 2 ? 'Cartes' : 'Viseur'}
          </button>
          <button className={onglet === 'enigme' ? 'actif' : ''} onClick={() => setOnglet('enigme')}>
            Énigme {resolu ? '✓' : ''}
          </button>
        </nav>
        <header className="tel-tete">
          <span className="tel-pastille" aria-hidden="true">
            {heros.nom[0]}
          </span>
          <div>
            <strong>{heros.nom}</strong>
            <span>{lieu ? LIEUX[ouverte][lieu] : 'Quai du Phare'}</span>
          </div>
          <span className="tel-etape">Étape {ROMAINS[etape - 1]}</span>
          <button className="tel-fermer" onClick={() => ouvrir(null)} aria-label="Fermer">
            ×
          </button>
        </header>

        <main className="tel-ecran">{onglet === 'enigme' ? <Enigme heros={ouverte} etape={etape} /> : etape === 2 ? <Cartes heros={ouverte} /> : <Viseur heros={ouverte} etape={etape} />}</main>
      </aside>
    </div>
  )
}
