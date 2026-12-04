import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { BRUME_MAX } from '../data'
import { useGlisse } from '../glisse'
import { EMPLACEMENTS, EPAISSEUR_JETON, RESERVE } from '../plateau'
import { totalBrume, useJeu } from '../store'
import Etiquette from './Etiquette'
import { survol, useSaisie } from './saisie'
import { textureBrume } from './textures'

const RAYON_JETON = 0.2
const PAR_PILE = 6

function Pile({ x, y, z, nombre, origine }: { x: number; y: number; z: number; nombre: number; origine: string }) {
  const saisir = useSaisie()
  if (nombre <= 0) return null
  const surAppui = (e: ThreeEvent<PointerEvent>) => {
    const jeu = useJeu.getState()
    if (jeu.choix?.type === 'cristal') {
      e.stopPropagation()
      if (origine !== 'reserve') jeu.retirerCristal(origine)
      return
    }
    saisir(e, { type: 'jeton', origine, x: 0, z: 0 })
  }
  return (
    <group position={[x, y, z]} onPointerDown={surAppui} {...survol}>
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
  const glisse = useGlisse((e) => e.glisse)
  const origine = glisse?.type === 'jeton' ? glisse.origine : null

  const affiches = useMemo(() => {
    const copie = { ...jetons }
    if (origine && origine !== 'reserve' && copie[origine]) copie[origine] -= 1
    return Object.entries(copie).filter(([, n]) => n > 0)
  }, [jetons, origine])

  const enReserve = BRUME_MAX - totalBrume(jetons) - (origine === 'reserve' ? 1 : 0)

  return (
    <group>
      {affiches.map(([place, n]) => {
        const e = EMPLACEMENTS[place]
        return (
          <group key={place}>
            <Pile x={e.x} y={e.y} z={e.z} nombre={n} origine={place} />
            <Nappe x={e.x} y={e.y + n * EPAISSEUR_JETON} z={e.z} nombre={n} />
          </group>
        )
      })}
      <Reserve nombre={enReserve} />
      {glisse?.type === 'jeton' && (
        <mesh position={[glisse.x, 0.55, glisse.z]} castShadow>
          <cylinderGeometry args={[RAYON_JETON, RAYON_JETON, EPAISSEUR_JETON * 0.92, 32]} />
          <meshStandardMaterial color="#b3bac6" roughness={0.5} />
        </mesh>
      )}
    </group>
  )
}
