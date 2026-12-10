import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { HEROS, POUVOIRS, type Heros } from '../data'
import { EPAISSEUR_CARTE, HAUTEUR_CARTE, ILES, LARGEUR_CARTE } from '../plateau'
import { useJeu } from '../store'
import { texturePouvoir, texturePouvoirVerso } from './textures'

const ECHELLE = 1.4
const DISTANCE = 7.7
const DECALAGE = 2

function CartePouvoir({ heros }: { heros: Heros }) {
  const actif = useJeu((e) => e.pouvoirs[heros.id])
  const enCours = useJeu((e) => e.ciblage?.heros === heros.id)
  const jouable = useJeu((e) => e.commencee && e.statut === 'en-cours' && !e.ciblage && Boolean(e.finA))
  const pivot = useRef<THREE.Group>(null)
  const place = useMemo(() => {
    const a = ILES.find((i) => i.id === heros.id)!.angle
    return { x: Math.cos(a) * DISTANCE + Math.sin(a) * DECALAGE, z: Math.sin(a) * DISTANCE - Math.cos(a) * DECALAGE, rot: Math.PI / 2 - a }
  }, [heros.id])
  const pouvoir = POUVOIRS[heros.id]
  const textures = useMemo(
    () => ({ recto: texturePouvoir({ heros: heros.nom, nom: pouvoir.nom, texte: pouvoir.texte, couleur: heros.couleur }), verso: texturePouvoirVerso(heros.couleur) }),
    [heros, pouvoir]
  )
  useEffect(() => () => {
    textures.recto.dispose()
    textures.verso.dispose()
  }, [textures])

  useFrame((_, dt) => {
    const p = pivot.current
    if (!p) return
    const flip = actif && !enCours ? 0 : Math.PI
    p.rotation.z += (flip - p.rotation.z) * (1 - Math.exp(-dt * 7))
    const levee = enCours ? 0.35 : 0
    p.position.y += (levee + Math.sin(p.rotation.z) * 0.6 - p.position.y) * (1 - Math.exp(-dt * 10))
  })

  const cliquable = actif && jouable
  const appui = (e: ThreeEvent<PointerEvent>) => {
    if (!cliquable) return
    e.stopPropagation()
    document.body.style.cursor = ''
    useJeu.getState().utiliserPouvoir(heros.id)
  }

  return (
    <group position={[place.x, (EPAISSEUR_CARTE * ECHELLE) / 2 + 0.003, place.z]} rotation={[0, place.rot, 0]} scale={ECHELLE}>
      <group ref={pivot} rotation={[0, 0, actif ? 0 : Math.PI]}>
        <mesh
          castShadow
          receiveShadow
          onPointerDown={appui}
          onPointerOver={(e) => {
            if (!cliquable) return
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <boxGeometry args={[LARGEUR_CARTE, EPAISSEUR_CARTE, HAUTEUR_CARTE]} />
          <meshStandardMaterial attach="material-0" color="#1b1712" />
          <meshStandardMaterial attach="material-1" color="#1b1712" />
          <meshStandardMaterial attach="material-2" map={textures.recto} roughness={0.6} emissive={heros.couleur} emissiveIntensity={cliquable ? 0.12 : 0} />
          <meshStandardMaterial attach="material-3" map={textures.verso} roughness={0.8} />
          <meshStandardMaterial attach="material-4" color="#1b1712" />
          <meshStandardMaterial attach="material-5" color="#1b1712" />
        </mesh>
      </group>
    </group>
  )
}

export default function CartesPouvoir() {
  return (
    <group>
      {HEROS.map((h) => (
        <CartePouvoir key={h.id} heros={h} />
      ))}
    </group>
  )
}
