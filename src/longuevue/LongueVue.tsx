import { useCallback, useEffect, useMemo, useState } from 'react'
import { ETAPES, HEROS, LIEU_ETAPE, LIEUX, lettreDe, type HerosId, type Lieu } from '../data'
import { Paroles } from '../hud/Allies'
import { useMoi } from '../reseau'
import { cleConfie, confier, useSolo } from '../solo'
import { ETAPE_FINALE, carteOmbre, herosEnAttente, lieuDe, obstacle, useJeu } from '../store'
import { ENIGMES, INDICES } from './contenu'
import { Lentille, MarqueDessin, reperesDe, type Repere } from './Objectif'
import type { ProprietesEnigme } from './commun'
import { Trace } from './etape1'
import { Cicatrice, Silhouette } from './etape2'
import { Constellation, Cristaux, Dalles, Engrenages } from './etape3'
import './longuevue.css'

const COMPOSANTS: Record<number, Partial<Record<HerosId, (p: ProprietesEnigme) => React.ReactNode>>> = {
  3: { ignis: Engrenages, vespera: Cristaux, aria: Dalles, sombrelune: Constellation },
}

const LIEUX_ORDRE: Lieu[] = ['1', '2', '3', 'pont']

function herosDe(id: HerosId) {
  return HEROS.find((h) => h.id === id)!
}

function Viseur({ heros, etape }: { heros: HerosId; etape: number }) {
  const figurine = useJeu((e) => e.figurines[heros])
  const jetons = useJeu((e) => e.jetons)
  const notes = useJeu((e) => e.notes)
  const illusion = useJeu((e) => e.effets.illusion[heros] === e.figurines[heros])
  const deplacer = useJeu((e) => e.deplacerFigurine)
  const noter = useJeu((e) => e.noter)
  const solo = useSolo((e) => e.moi !== null)
  const confies = useSolo((e) => e.confies)
  const ici: Lieu = lieuDe(heros, figurine) ?? '1'
  const [regard, setRegard] = useState<Lieu>(ici)
  const [info, setInfo] = useState('')
  const [vu, setVu] = useState<Repere | null>(null)
  const [explore, setExplore] = useState(false)
  const liste = useMemo(() => INDICES[etape]?.[heros] ?? [], [etape, heros])
  const reperes = useMemo(() => (illusion && regard === ici ? [] : reperesDe(liste, regard)), [liste, regard, illusion, ici])
  const brumeRegard = Boolean(jetons[`${heros}-${regard}`])
  const voile = Boolean(jetons[figurine])
  const trouves = liste.filter((_, i) => notes[`${heros}-${etape}-${i}`]).length
  const resolu = useJeu((e) => Boolean(e.resolues[`${heros}-${etape}`]))
  const cible = LIEU_ETAPE[etape]

  useEffect(() => {
    setRegard(ici)
    setInfo('')
  }, [ici, heros, etape])

  const surVue = useCallback(
    (r: Repere | null) => {
      setVu(r)
      if (r) noter(heros, etape, r.index)
    },
    [heros, etape, noter],
  )

  const choisir = (l: Lieu) => {
    setInfo('')
    if (l === ici) return setRegard(ici)
    const emplacement = `${heros}-${l}`
    const raison = obstacle(useJeu.getState(), heros, emplacement)
    if (raison) return setInfo(raison)
    deplacer(heros, emplacement)
  }

  const reste = (l: Lieu) =>
    !jetons[`${heros}-${l}`] && (etape === 2 ? l === cible && !resolu : liste.some((indice, i) => indice.lieu === l && !notes[`${heros}-${etape}-${i}`]))
  const lieux = LIEUX_ORDRE
  const nom = (l: Lieu) => LIEUX[heros][l]
  const confie = vu ? confies[cleConfie(etape, heros, vu.index)] : undefined
  const allies = HEROS.filter((h) => h.id !== heros)

  let centre: string | null = null
  if (voile) centre = 'La brume t’entoure : change de lieu pour y voir clair.'
  else if (brumeRegard) centre = 'Ce lieu est dans la brume. Impossible de voir à travers.'
  else if (illusion && regard === ici && liste.length > 0) centre = "L'illusion de l'Ombre : les indices d'ici restent cachés. Va dans un autre lieu, puis reviens."

  let aide = ''
  if (info) aide = info
  else if (!centre && !vu && reperes.length === 0 && cible && regard !== cible) aide = `Rien à voir ici. Cette étape se joue à ${nom(cible)}.`
  else if (!centre && !vu && reperes.length === 0 && etape !== 2) aide = 'Rien à chercher dans le paysage à cette étape.'
  else if (!centre && !vu && !explore) aide = 'Glisse pour regarder autour de toi.'

  return (
    <div className="v-vue" onPointerDown={() => setExplore(true)}>
      <Lentille heros={heros} lieu={regard} reperes={reperes} brume={voile || brumeRegard} traverse={false} surVue={surVue} />

      {etape === 2 && !centre && regard === cible && <Silhouette heros={heros} />}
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
          const brume = Boolean(jetons[`${heros}-${l}`])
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
              {l === ici ? <small>tu es ici</small> : brume ? <small>brume</small> : reste(l) ? <i aria-label="quelque chose à voir" /> : null}
            </button>
          )
        })}
      </div>

      {vu && !centre && (
        <div className="v-note" role="status">
          <p className="v-note-qui">Décris ce que tu vois</p>
          <p className="v-note-texte">Regarde chaque détail : à qui cela peut-il servir ?</p>
          {solo && (
            <div className="v-note-choix" onPointerDown={(e) => e.stopPropagation()}>
              {confie ? (
                <p className="v-note-fait">Tu l'as décrit à {herosDe(confie).nom}.</p>
              ) : (
                <span>Le décrire à</span>
              )}
              {allies.map((h) => (
                <button key={h.id} className={`v-note-dire${confie === h.id ? ' choisi' : ''}`} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => confier(heros, vu.index, h.id)}>
                  {h.nom}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {aide && <p className={`v-aide${info ? ' alerte' : ''}`}>{aide}</p>}
    </div>
  )
}

function Resultat({ heros, etape }: { heros: HerosId; etape: number }) {
  const resolu = useJeu((e) => Boolean(e.resolues[`${heros}-${etape}`]))
  const lettre = useJeu((e) => Boolean(e.lettres[`${heros}-${etape}`]))
  if (!resolu) return null
  return lettre ? (
    <div className="e-lettre" role="status">
      <span>Ta lettre</span>
      <strong>{lettreDe(heros, etape)}</strong>
      <small>
        Elle rejoint ta main. À la fin, vos 12 lettres formeront un mot.
      </small>
    </div>
  ) : (
    <div className="e-lettre rate" role="status">
      <span>Raté</span>
      <strong>—</strong>
      <small>Pas de lettre pour cette étape : il en manquera une à l'équipe pour trouver le mot.</small>
    </div>
  )
}

function Final({ heros }: { heros: HerosId }) {
  const lettres = useJeu((e) => e.lettres)
  return (
    <section className="e-page" aria-label="Le mot secret">
      <div className="e-tete">
        <p className="e-sur">Dernière étape</p>
        <h3>Le mot secret</h3>
        <p>Ferme ta longue-vue : les lettres de toute l'équipe sont réunies sur la table. Trouvez ensemble le mot de 12 lettres qui les utilise toutes.</p>
      </div>
      <div className="e-droite">
        <ol className="e-recap">
          {ETAPES.map((et, i) => (
            <li key={et.numero}>
              <span>Étape {et.numero}</span>
              <strong>{lettres[`${heros}-${i + 1}`] ? lettreDe(heros, i + 1) : '—'}</strong>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Enigme({ heros, etape }: { heros: HerosId; etape: number }) {
  const resolues = useJeu((e) => e.resolues)
  const resoudre = useJeu((e) => e.resoudre)
  const boussole = useJeu((e) => (e.effets.boussole[heros]?.etape === e.etape ? e.effets.boussole[heros]!.texte : null))
  const tiree = useJeu((e) => e.effets.cartes[heros])
  const solo = useSolo((e) => e.moi !== null)
  const figurine = useJeu((e) => e.figurines[heros])
  const carteDe = tiree ? carteOmbre(tiree) : null
  if (etape >= ETAPE_FINALE) return <Final heros={heros} />
  const enigme = ENIGMES[etape][heros]
  const resolu = Boolean(resolues[`${heros}-${etape}`])
  const proprietes = { resolu, resoudre: (reussi?: boolean) => resoudre(heros, etape, reussi) }
  const Composant = COMPOSANTS[etape]?.[heros]
  const attente = herosEnAttente(resolues, etape).filter((h) => h.id !== heros)
  const cible = LIEU_ETAPE[etape]
  const ailleurs = cible && lieuDe(heros, figurine) !== cible

  return (
    <section className="e-page" aria-label="Ton énigme">
      <div className="e-tete">
        <p className="e-sur">Ton énigme</p>
        <h3>{enigme.titre}</h3>
        {!resolu && ailleurs && (
          <p className="e-astuce">
            Avance ton pion jusqu'à {LIEUX[heros][cible]} : c'est là que se joue l'étape {etape}.
          </p>
        )}
        {!resolu && <p>{enigme.consigne}</p>}
        {carteDe && (
          <p className={`lv-effet ${carteDe.type}`}>
            <strong>{carteDe.type === 'bonus' ? 'Ton bonus' : 'Ton malus'} · {carteDe.nom}.</strong> {carteDe.texte}
          </p>
        )}
        {boussole && !resolu && <p className="lv-effet bonus">Boussole enchantée : {boussole}</p>}
        {resolu && attente.length > 0 && <p className="e-astuce">On attend encore {attente.map((h) => h.nom).join(', ')}.</p>}
      </div>
      <div className="e-droite">
        <Resultat heros={heros} etape={etape} />
        {solo && !resolu && (
          <div className="lv-allies">
            <p className="e-sur">Tes alliés te disent</p>
            <Paroles etape={etape} indicesSeuls />
          </div>
        )}
        {etape === 1 ? <Trace key={`${heros}-1`} heros={heros} {...proprietes} /> : etape === 2 ? <Cicatrice key={`${heros}-2`} heros={heros} {...proprietes} /> : Composant && !resolu && <Composant key={`${heros}-${etape}`} {...proprietes} />}
      </div>
    </section>
  )
}

export default function LongueVue() {
  const ouverte = useJeu((e) => e.longueVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const moi = useMoi()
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
      {!moi && <nav className="tel-joueurs" aria-label="Longue-vue affichée">
        {HEROS.map((h) => (
          <button key={h.id} className={h.id === ouverte ? 'actif' : ''} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => ouvrir(h.id)} aria-pressed={h.id === ouverte}>
            <span aria-hidden="true" />
            {h.nom}
          </button>
        ))}
      </nav>}

      <aside className="lv tel" style={{ '--couleur': heros.couleur } as React.CSSProperties} aria-label={`Longue-vue de ${heros.nom}`}>
        <header className="tel-haut">
          <div className="tel-qui">
            <span className="tel-pastille" aria-hidden="true" />
            <strong>{heros.nom}</strong>
            <svg className="tel-marque" viewBox="-14 -14 28 28" role="img" aria-label="Ta marque">
              <title>Ta marque : elle désigne ce qui t'appartient chez tes alliés</title>
              <MarqueDessin marque={{ heros: ouverte }} />
            </svg>
            <span>{lieu ? LIEUX[ouverte][lieu] : ''}</span>
          </div>
          <div className="tel-droite">
            <span>
              {etape >= ETAPE_FINALE ? 'Mot secret' : `Étape ${etape} sur ${ETAPES.length}${resolu ? ' · terminée' : ''}`}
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
