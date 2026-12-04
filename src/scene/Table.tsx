import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { textureBois } from './textures'

export const LARGEUR_TABLE = 18
export const PROFONDEUR_TABLE = 15
const EPAISSEUR = 0.5

export default function Table() {
  const dessus = useMemo(() => {
    const t = textureBois(11)
    t.repeat.set(1.6, 1.4)
    return t
  }, [])
  const chant = useMemo(() => {
    const t = textureBois(23)
    t.repeat.set(2, 0.15)
    return t
  }, [])
  useEffect(() => () => {
    dessus.dispose()
    chant.dispose()
  }, [dessus, chant])

  const pieds: [number, number][] = [
    [-LARGEUR_TABLE / 2 + 0.8, -PROFONDEUR_TABLE / 2 + 0.8],
    [LARGEUR_TABLE / 2 - 0.8, -PROFONDEUR_TABLE / 2 + 0.8],
    [-LARGEUR_TABLE / 2 + 0.8, PROFONDEUR_TABLE / 2 - 0.8],
    [LARGEUR_TABLE / 2 - 0.8, PROFONDEUR_TABLE / 2 - 0.8],
  ]

  return (
    <group>
      <mesh position={[0, -EPAISSEUR / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[LARGEUR_TABLE, EPAISSEUR, PROFONDEUR_TABLE]} />
        <meshStandardMaterial attach="material-0" map={chant} roughness={0.7} />
        <meshStandardMaterial attach="material-1" map={chant} roughness={0.7} />
        <meshStandardMaterial attach="material-2" map={dessus} roughness={0.55} />
        <meshStandardMaterial attach="material-3" color="#3a2312" roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={chant} roughness={0.7} />
        <meshStandardMaterial attach="material-5" map={chant} roughness={0.7} />
      </mesh>
      {pieds.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, -EPAISSEUR - 3, z]} castShadow>
          <boxGeometry args={[0.7, 6, 0.7]} />
          <meshStandardMaterial color="#4a2c16" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, -EPAISSEUR - 6, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color={new THREE.Color('#141a26')} roughness={1} />
      </mesh>
    </group>
  )
}
