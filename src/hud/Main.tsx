import { CARTES, COULEURS_CARTES, ETAPES, HEROS, destinataireCarte, lettreDe } from '../data'
import { useMoi } from '../reseau'
import { useJeu, type Vue } from '../store'

const VUES: { id: Vue; nom: string }[] = [
  { id: 'ile', nom: 'Mon île' },
  { id: 'marche', nom: 'Marché' },
  { id: 'table', nom: 'Table' },
  { id: 'dessus', nom: 'Dessus' },
]

export default function Main() {
  const moi = useMoi()
  const enJeu = useJeu((e) => e.commencee && e.statut === 'en-cours')
  const lettres = useJeu((e) => e.lettres)
  const etape = useJeu((e) => e.etape)
  const resolues = useJeu((e) => e.resolues)
  const tirage = useJeu((e) => Boolean(e.tirage))
  const vue = useJeu((e) => e.vue)
  const choisirVue = useJeu((e) => e.choisirVue)
  const ouvrir = useJeu((e) => e.ouvrirLongueVue)
  const toucherCarte = useJeu((e) => e.toucherCarte)
  if (!moi || !enJeu) return null
  const heros = HEROS.find((h) => h.id === moi)!
  const aLire = etape === 2 ? CARTES.filter((c) => destinataireCarte(c) === moi && !resolues[`${c.heros}-2`]) : []

  return (
    <footer className="main" style={{ '--couleur': heros.couleur } as React.CSSProperties}>
      <div className="main-moi">
        <strong>{heros.nom}</strong>
        <ol className="main-lettres" aria-label="Tes lettres">
          {ETAPES.map((_, i) => {
            const etat = lettres[`${moi}-${i + 1}`]
            return (
              <li key={i} className={etat ? 'gagnee' : etat === false ? 'ratee' : ''} aria-label={etat ? lettreDe(moi, i + 1) : etat === false ? 'Lettre ratée' : 'Lettre à gagner'}>
                {etat ? lettreDe(moi, i + 1) : etat === false ? '×' : ''}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="main-actions">
        {!tirage && aLire.length > 0 && (
          <div className="main-cartes">
            <span>À lire à voix haute</span>
            {aLire.map((c) => {
              const h = HEROS.find((x) => x.id === c.heros)!
              return (
                <button key={c.id} style={{ '--couleur': h.couleur } as React.CSSProperties} onClick={() => toucherCarte(c.id)} aria-label={`Lire la carte ${COULEURS_CARTES[c.heros].toLowerCase()}, pour ${h.nom}`}>
                  {h.nom}
                </button>
              )
            })}
          </div>
        )}
        <button className="main-longue-vue" onClick={() => ouvrir(moi)} disabled={tirage}>
          Ouvrir ma longue-vue
        </button>
      </div>

      <nav className="main-vues" aria-label="Point de vue">
        {VUES.map((v) => (
          <button key={v.id} className={v.id === vue ? 'actif' : ''} onClick={() => choisirVue(v.id)}>
            {v.nom}
          </button>
        ))}
      </nav>
    </footer>
  )
}
