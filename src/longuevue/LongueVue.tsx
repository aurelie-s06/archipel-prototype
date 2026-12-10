import { useCallback, useEffect, useMemo, useState } from 'react'
import { CICATRICES, HEROS, LIEUX, type HerosId, type Lieu } from '../data'
import { herosEnAttente, lieuDe, obstacle, useJeu } from '../store'
import { ENIGMES, INDICES } from './contenu'
import { Lentille, reperesDe, type Repere } from './Objectif'
import type { ProprietesEnigme } from './commun'
import { Rituel } from './etape1'
import { Cicatrice } from './etape2'
import { Constellation, Cristaux, Dalles, Engrenages } from './etape3'
import { Anneaux, Inclinaison, Miroirs, Verrou } from './etape4'
import './longuevue.css'

const COMPOSANTS: Record<number, Partial<Record<HerosId, (p: ProprietesEnigme) => React.ReactNode>>> = {
  3: { ignis: Engrenages, vespera: Cristaux, aria: Dalles, sombrelune: Constellation },
  4: { ignis: Anneaux, vespera: Inclinaison, aria: Miroirs, sombrelune: Verrou },
}

const LIEUX_ORDRE: Lieu[] = ['1', '2', '3', 'pont']

function herosDe(id: HerosId) {
  return HEROS.find((h) => h.id === id)!
}

function Viseur({ heros, etape }: { heros: HerosId; etape: number }) {
  const figurine = useJeu((e) => e.figurines[heros])
  const jetons = useJeu((e) => e.jetons)
  const notes = useJeu((e) => e.notes)
  const vision = useJeu((e) => Boolean(e.visions[`${heros}-${e.etape}`]))
  const deplacer = useJeu((e) => e.deplacerFigurine)
  const noter = useJeu((e) => e.noter)
  const ici: Lieu | 'quai' = lieuDe(heros, figurine) ?? 'quai'
  const [regard, setRegard] = useState<Lieu | 'quai'>(ici)
  const [info, setInfo] = useState('')
  const [vu, setVu] = useState<Repere | null>(null)
  const [explore, setExplore] = useState(false)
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

  const reste = (l: Lieu) => !jetons[`${heros}-${l}`] && liste.some((indice, i) => indice.lieu === l && !notes[`${heros}-${etape}-${i}`])
  const lieux: (Lieu | 'quai')[] = etape === 4 ? [...LIEUX_ORDRE, 'quai'] : LIEUX_ORDRE
  const nom = (l: Lieu | 'quai') => (l === 'quai' ? 'Le Quai du Phare' : LIEUX[heros][l])
  const allie = vu ? herosDe(vu.indice.pour) : null

  let centre: string | null = null
  if (voile) centre = 'Tu es pris dans la brume. Un allié doit la dissiper avec son pouvoir.'
  else if (brumeRegard && !vision) centre = 'Ce lieu est dans la brume. Impossible de voir à travers.'
  else if (regard === 'quai') centre = 'Prends ton fragment de lentille sur le plateau.'

  let aide = ''
  if (info) aide = info
  else if (!centre && !vu && reperes.length === 0) aide = liste.length === 0 ? 'Rien à chercher dans le paysage à cette étape.' : 'Rien à voir ici. Va dans un autre lieu.'
  else if (!centre && !vu && !explore) aide = 'Glisse pour regarder autour de toi.'

  return (
    <div className="v-vue" onPointerDown={() => setExplore(true)}>
      <Lentille heros={heros} lieu={regard} reperes={reperes} brume={voile || (brumeRegard && !vision)} traverse={!voile && brumeRegard && vision} surVue={surVue} />

      {centre && <p className="v-centre">{centre}</p>}

      <div className="v-lieux" role="group" aria-label="Se déplacer sur ton île">
        <p>
          Aller à
          {liste.length > 0 && (
            <span>
              {trouves} indice{trouves > 1 ? 's' : ''} sur {liste.length}
            </span>
          )}
        </p>
        {lieux.map((l) => {
          const brume = l !== 'quai' && Boolean(jetons[`${heros}-${l}`])
          return (
            <button
              key={l}
              className={`v-lieu${l === ici ? ' ici' : ''}${l === regard && l !== ici ? ' regard' : ''}${brume ? ' brume' : ''}`}
              onClick={() => choisir(l)}
              onPointerDown={(e) => e.stopPropagation()}
              aria-pressed={l === ici}
              disabled={voile}
            >
              {nom(l)}
              {l === ici ? <small>tu es ici</small> : brume ? <small>brume</small> : l !== 'quai' && reste(l) ? <i aria-label="quelque chose à voir" /> : null}
            </button>
          )
        })}
      </div>

      {vu && allie && !centre && (
        <div className="v-note" style={{ '--couleur': allie.couleur } as React.CSSProperties} role="status">
          <p className="v-note-qui">{vu.indice.pour === heros ? "C'est pour toi" : `Dis à ${allie.nom}`}</p>
          <p className="v-note-texte">{vu.indice.texte}</p>
        </div>
      )}

      {aide && <p className={`v-aide${info ? ' alerte' : ''}`}>{aide}</p>}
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
  const attente = herosEnAttente(resolues, etape).filter((h) => h.id !== heros)
  const mot = etape === 4 && heros !== 'sombrelune' && resolues[`${heros}-2`] ? CICATRICES[heros].mot : null

  return (
    <section className="e-page" aria-label="Ton énigme">
      <div className="e-tete">
        <p className="e-sur">Ton énigme</p>
        <h3>{enigme.titre}</h3>
        <p>{enigme.consigne}</p>
        {mot && (
          <p className="e-mot">
            Dicte ton mot à Sombrelune : <strong>{mot}</strong>
          </p>
        )}
        {resolu && attente.length > 0 && <p className="e-astuce">Bravo. On attend encore {attente.map((h) => h.nom).join(', ')}.</p>}
      </div>
      <div className="e-droite">{etape === 1 ? <Rituel key={`${heros}-1`} heros={heros} {...proprietes} /> : etape === 2 ? <Cicatrice key={`${heros}-2`} heros={heros} {...proprietes} /> : Composant && <Composant key={`${heros}-${etape}`} {...proprietes} />}</div>
    </section>
  )
}

export default function LongueVue() {
  const ouverte = useJeu((e) => e.longueVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const etape = useJeu((e) => e.etape)
  const figurine = useJeu((e) => (e.longueVue ? e.figurines[e.longueVue] : ''))
  const resolu = useJeu((e) => Boolean(e.longueVue && e.resolues[`${e.longueVue}-${e.etape}`]))

  useEffect(() => {
    if (!ouverte) return
    const surTouche = (ev: KeyboardEvent) => ev.key === 'Escape' && ouvrir(null)
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [ouverte, ouvrir])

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
        <header className="tel-haut">
          <div className="tel-qui">
            <span className="tel-pastille" aria-hidden="true" />
            <strong>{heros.nom}</strong>
            <span>{lieu ? LIEUX[ouverte][lieu] : 'Quai du Phare'}</span>
          </div>
          <div className="tel-droite">
            <span>
              Étape {etape} sur 4{resolu ? ' · énigme résolue' : ''}
            </span>
            <button className="tel-fermer" onClick={() => ouvrir(null)} aria-label="Fermer la longue-vue">
              ×
            </button>
          </div>
        </header>
        <div className="tel-scene">
          <Viseur heros={ouverte} etape={etape} />
        </div>
        <Enigme heros={ouverte} etape={etape} />
      </aside>
    </div>
  )
}
