import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EMPLACEMENTS, EPAISSEUR_JETON } from '../plateau'
import { ciblesPouvoir, useJeu } from '../store'

function Anneau({ x, y, z, couleur }: { x: number; y: number; z: number; couleur: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + 0.12 * Math.sin(clock.elapsedTime * 5))
  })
  return (
    <mesh ref={ref} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
      <ringGeometry args={[0.3, 0.37, 48]} />
      <meshBasicMaterial color={couleur} transparent opacity={0.9} depthTest={false} toneMapped={false} />
    </mesh>
  )
}

export default function Marques() {
  const marques = useJeu((e) => e.marques)
  const jetons = useJeu((e) => e.jetons)
  const ciblage = useJeu((e) => e.ciblage)
  const effacerMarques = useJeu((e) => e.effacerMarques)

  useEffect(() => {
    if (marques.ids.length === 0) return
    const id = setTimeout(() => effacerMarques(marques.id), 6000)
    return () => clearTimeout(id)
  }, [marques, effacerMarques])

  const hauteur = (place: string) => EMPLACEMENTS[place].y + (jetons[place] ?? 0) * EPAISSEUR_JETON + 0.02
  const aRetirer = ciblage ? ciblesPouvoir(jetons, ciblage.heros) : []

  return (
    <group>
      {marques.ids.map((place) => {
        const e = EMPLACEMENTS[place]
        return <Anneau key={`m-${place}`} x={e.x} y={hauteur(place)} z={e.z} couleur="#e0675e" />
      })}
      {aRetirer.map((place) => {
        const e = EMPLACEMENTS[place]
        return <Anneau key={`c-${place}`} x={e.x} y={hauteur(place)} z={e.z} couleur="#4cc38a" />
      })}
    </group>
  )
}
