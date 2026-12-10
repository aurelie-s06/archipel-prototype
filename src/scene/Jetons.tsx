import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { JETONS_BRUME } from '../data'
import { EMPLACEMENTS, EPAISSEUR_JETON, RESERVE } from '../plateau'
import { ciblesPouvoir, totalBrume, useJeu } from '../store'
import Etiquette from './Etiquette'
import { textureBrume } from './textures'

const RAYON_JETON = 0.2
const PAR_PILE = 8

function Pile({ x, y, z, nombre, origine, ciblable }: { x: number; y: number; z: number; nombre: number; origine: string; ciblable?: boolean }) {
  if (nombre <= 0) return null
  const surAppui = (e: ThreeEvent<PointerEvent>) => {
    if (!ciblable) return
    e.stopPropagation()
    useJeu.getState().retirerAvecPouvoir(origine)
  }
  const survol = ciblable
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        },
        onPointerOut: () => {
          document.body.style.cursor = ''
        },
      }
    : {}
  return (
    <group position={[x, y, z]} onPointerDown={surAppui} {...survol}>
      {ciblable && (
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.6, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {Array.from({ length: nombre }, (_, i) => (
        <mesh key={i} position={[0, EPAISSEUR_JETON * (i + 0.5), 0]} rotation={[0, i * 0.7, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[RAYON_JETON, RAYON_JETON, EPAISSEUR_JETON * 0.92, 32]} />
          <meshStandardMaterial color={i % 2 ? '#a7aebb' : '#9aa1ae'} roughness={0.55} />
        </mesh>
      ))}
    </group>
  )
}

function Nappe({ x, y, z, nombre }: { x: number; y: number; z: number; nombre: number }) {
  const groupe = useRef<THREE.Group>(null)
  const graine = useMemo(() => Math.random() * 10, [])
  const texture = textureBrume()
  const force = Math.min(1, 0.55 + 0.15 * nombre)
  const taille = 0.95 + 0.12 * Math.min(nombre, 4)

  useFrame(({ clock }) => {
    if (!groupe.current) return
    const t = clock.elapsedTime
    groupe.current.rotation.y = t * 0.3 + graine
    groupe.current.position.y = y + 0.04 * Math.sin(t * 0.8 + graine)
  })

  const bouffees: [number, number, number][] = [
    [0.15, 0.14, 0],
    [-0.13, 0.2, 0.09],
    [0, 0.28, -0.14],
    [0.05, 0.38, 0.1],
  ]

  return (
    <group ref={groupe} position={[x, y, z]}>
      {bouffees.map((p, i) => (
        <sprite key={i} position={p} scale={taille}>
          <spriteMaterial map={texture} color="#eef2f8" transparent opacity={0.6 * force} depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}

function CibleMaree() {
  const maree = useJeu((e) => e.maree)
  const hauteur = useJeu((e) => (e.maree ? (e.jetons[e.maree.cible] ?? 0) * EPAISSEUR_JETON : 0))
  const fantome = useRef<THREE.Mesh>(null)
  const anneau = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (fantome.current) fantome.current.position.y = 0.55 + 0.08 * Math.sin(t * 3)
    if (anneau.current) anneau.current.scale.setScalar(1 + 0.15 * Math.sin(t * 4))
  })

  if (!maree) return null
  const e = EMPLACEMENTS[maree.cible]
  return (
    <group
      position={[e.x, e.y + hauteur, e.z]}
      onPointerDown={(ev) => {
        ev.stopPropagation()
        document.body.style.cursor = ''
        useJeu.getState().poserMaree()
      }}
      onPointerOver={(ev) => {
        ev.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={anneau} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <ringGeometry args={[0.32, 0.4, 48]} />
        <meshBasicMaterial color="#b58cff" transparent opacity={0.95} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh ref={fantome}>
        <cylinderGeometry args={[RAYON_JETON, RAYON_JETON, EPAISSEUR_JETON, 32]} />
        <meshStandardMaterial color="#c9b8ff" emissive="#7a5cd6" emissiveIntensity={0.6} transparent opacity={0.75} />
      </mesh>
    </group>
  )
}

function Reserve({ nombre }: { nombre: number }) {
  const piles = [Math.min(nombre, PAR_PILE), Math.max(0, nombre - PAR_PILE)]
  return (
    <group>
      <mesh position={[RESERVE.x, 0.01, RESERVE.z]} receiveShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.02, 48]} />
        <meshStandardMaterial color="#1d2436" roughness={1} />
      </mesh>
      {piles.map((n, i) => (
        <Pile key={i} x={RESERVE.x + (i === 0 ? -0.24 : 0.24)} y={0.02} z={RESERVE.z} nombre={n} origine="reserve" />
      ))}
      <Etiquette texte={`Réserve de brume · ${nombre}`} position={[RESERVE.x, 0.03, RESERVE.z + 1.05]} largeur={2} couleur="#c7cfdf" fond="rgba(11, 17, 32, 0.72)" />
    </group>
  )
}

export default function Jetons() {
  const jetons = useJeu((e) => e.jetons)
  const ciblage = useJeu((e) => e.ciblage)
  const cibles = useMemo(() => (ciblage ? ciblesPouvoir(jetons, ciblage.heros) : []), [jetons, ciblage])
  const affiches = Object.entries(jetons).filter(([, n]) => n > 0)

  return (
    <group>
      {affiches.map(([place, n]) => {
        const e = EMPLACEMENTS[place]
        return (
          <group key={place}>
            <Pile x={e.x} y={e.y} z={e.z} nombre={n} origine={place} ciblable={cibles.includes(place)} />
            <Nappe x={e.x} y={e.y + n * EPAISSEUR_JETON} z={e.z} nombre={n} />
          </group>
        )
      })}
      <CibleMaree />
      <Reserve nombre={JETONS_BRUME - totalBrume(jetons)} />
    </group>
  )
}
