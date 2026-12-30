import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CARTES, COULEURS_CARTES, HEROS, destinataireCarte, type CarteVerite } from '../data'
import { useGlisse } from '../glisse'
import { EPAISSEUR_CARTE, HAUTEUR_CARTE, LARGEUR_CARTE, hauteurSol } from '../plateau'
import { useMoi } from '../reseau'
import { useJeu, type EtatCarte } from '../store'
import { survol, useSaisie } from './saisie'
import { textureRecto, textureVerso } from './textures'

const PAS_PILE = 0.013
const HAUTEUR_LEVEE = 0.45

function angleVers(actuel: number, cible: number) {
  let delta = (cible - actuel) % (Math.PI * 2)
  if (delta > Math.PI) delta -= Math.PI * 2
  if (delta < -Math.PI) delta += Math.PI * 2
  return actuel + delta
}

function Carte({ carte, etat }: { carte: CarteVerite; etat: EtatCarte }) {
  const saisir = useSaisie()
  const glisse = useGlisse((e) => (e.glisse?.type === 'carte' && e.glisse.id === carte.id ? e.glisse : null))
  const groupe = useRef<THREE.Group>(null)
  const pivot = useRef<THREE.Group>(null)
  const vecteur = useMemo(() => new THREE.Vector3(), [])
  const couleur = HEROS.find((h) => h.id === carte.heros)!.couleur
  const textures = useMemo(
    () => ({
      recto: textureRecto({ lettre: carte.lettre, couleur, nomCouleur: COULEURS_CARTES[carte.heros], texte: carte.texte }),
      verso: textureVerso({ couleur, nomCouleur: COULEURS_CARTES[carte.heros] }),
    }),
    [carte, couleur]
  )
  useEffect(() => () => {
    textures.recto.dispose()
    textures.verso.dispose()
  }, [textures])

  const cible: [number, number, number] = glisse
    ? [glisse.x + glisse.dx, HAUTEUR_LEVEE, glisse.z + glisse.dz]
    : [etat.x, hauteurSol(etat.x, etat.z) + EPAISSEUR_CARTE / 2 + 0.003 + etat.ordre * PAS_PILE, etat.z]

  const enVol = () => Boolean(groupe.current && Math.hypot(groupe.current.position.x - etat.x, groupe.current.position.z - etat.z) > 0.3)

  useLayoutEffect(() => {
    if (!groupe.current || !pivot.current) return
    groupe.current.position.set(...cible)
    groupe.current.rotation.y = etat.rot
    pivot.current.rotation.z = etat.recto ? 0 : Math.PI
  }, [])

  useFrame((_, dt) => {
    const g = groupe.current
    const p = pivot.current
    if (!g || !p) return
    const t = 1 - Math.exp(-dt * 12)
    g.position.lerp(vecteur.set(...cible), t)
    g.rotation.y += (angleVers(g.rotation.y, etat.rot) - g.rotation.y) * t
    const flip = etat.recto ? 0 : Math.PI
    p.rotation.z += (flip - p.rotation.z) * (1 - Math.exp(-dt * 9))
    p.position.y = Math.sin(p.rotation.z) * 0.5
  })

  return (
    <group ref={groupe}>
      <group ref={pivot}>
        <mesh
          castShadow
          receiveShadow
          onPointerDown={(e) => !enVol() && saisir(e, { type: 'carte', id: carte.id }, { x: etat.x, z: etat.z })}
          {...survol}
        >
          <boxGeometry args={[LARGEUR_CARTE, EPAISSEUR_CARTE, HAUTEUR_CARTE]} />
          <meshStandardMaterial attach="material-0" color="#efe6d0" />
          <meshStandardMaterial attach="material-1" color="#efe6d0" />
          <meshStandardMaterial attach="material-2" map={textures.recto} roughness={0.75} />
          <meshStandardMaterial attach="material-3" map={textures.verso} roughness={0.6} />
          <meshStandardMaterial attach="material-4" color="#efe6d0" />
          <meshStandardMaterial attach="material-5" color="#efe6d0" />
        </mesh>
      </group>
    </group>
  )
}

export default function Cartes() {
  const cartes = useJeu((e) => e.cartes)
  const lecture = useJeu((e) => e.etape === 2)
  const moi = useMoi()
  return (
    <group>
      {CARTES.map((c) => (
        <Carte key={c.id} carte={c} etat={lecture && moi === destinataireCarte(c) ? { ...cartes[c.id], recto: true } : cartes[c.id]} />
      ))}
    </group>
  )
}
