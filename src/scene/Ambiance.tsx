import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { HAUT_QUAI } from '../plateau'
import { useJeu } from '../store'

const NUIT = new THREE.Color('#0b1120')
const BRUME = new THREE.Color('#3b4252')

export default function Ambiance() {
  const statut = useJeu((e) => e.statut)
  const brouillard = useRef<THREE.Fog>(null)

  useFrame((_, dt) => {
    const f = brouillard.current
    if (!f) return
    const defaite = statut === 'defaite'
    const t = 1 - Math.exp(-dt * 1.2)
    f.color.lerp(defaite ? BRUME : NUIT, t)
    f.near += ((defaite ? 4 : 26) - f.near) * t
    f.far += ((defaite ? 26 : 50) - f.far) * t
  })

  return (
    <>
      <fog ref={brouillard} attach="fog" args={['#0b1120', 26, 50]} />
      {statut === 'victoire' && (
        <>
          <Sparkles position={[0, HAUT_QUAI + 2.4, 0]} count={90} scale={[7, 4, 7]} size={6} speed={0.5} color="#ffe27a" />
          <Sparkles position={[0, 1, 0]} count={160} scale={[14, 2, 14]} size={3} speed={0.3} color="#fff4c2" />
        </>
      )}
    </>
  )
}
