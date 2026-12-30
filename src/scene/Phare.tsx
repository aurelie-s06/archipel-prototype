import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HAUT_QUAI } from '../plateau'
import { lumiereDuPhare, useJeu } from '../store'
import { maintenant } from '../temps'
import { textureDegrade } from './textures'

const HAUT_TOUR = 2.6
const RAYON_BAS = 0.48
const RAYON_HAUT = 0.3
const Y_LANTERNE = HAUT_QUAI + HAUT_TOUR + 0.3
const PORTEE = 5.2
const PENTE = Math.atan2(Y_LANTERNE - 0.2, PORTEE)
const LONGUEUR = Math.hypot(Y_LANTERNE - 0.2, PORTEE)
const OUVERTURE = 0.2

function rayonA(h: number) {
  return RAYON_BAS - (RAYON_BAS - RAYON_HAUT) * (h / HAUT_TOUR)
}

export default function Phare() {
  const resolues = useJeu((e) => Object.values(e.resolues).filter(Boolean).length)
  const statut = useJeu((e) => e.statut)
  const clignote = useJeu((e) => e.clignote)
  const cible = lumiereDuPhare(resolues, statut)
  const lumiere = useRef(cible)
  const rotation = useRef<THREE.Group>(null)
  const ampoule = useRef<THREE.PointLight>(null)
  const projecteur = useRef<THREE.SpotLight>(null)
  const viseur = useRef<THREE.Object3D>(null)
  const verre = useRef<THREE.MeshStandardMaterial>(null)
  const faisceau = useRef<THREE.MeshBasicMaterial>(null)
  const halo = useRef<THREE.MeshBasicMaterial>(null)
  const degrade = useMemo(() => textureDegrade(), [])

  useEffect(() => () => degrade.dispose(), [degrade])

  useEffect(() => {
    if (projecteur.current && viseur.current) projecteur.current.target = viseur.current
  }, [])

  useFrame((_, dt) => {
    lumiere.current += (cible - lumiere.current) * Math.min(1, dt * 3)
    const depuis = maintenant() - clignote
    const l = depuis < 1600 && Math.floor(depuis / 160) % 2 === 0 ? lumiere.current * 0.1 : lumiere.current
    if (rotation.current) rotation.current.rotation.y -= dt * 0.6
    if (ampoule.current) ampoule.current.intensity = 6 * l
    if (projecteur.current) projecteur.current.intensity = 40 * l
    if (verre.current) verre.current.emissiveIntensity = 0.3 + 3.2 * l
    if (faisceau.current) faisceau.current.opacity = 0.22 * Math.min(l, 1.3)
    if (halo.current) halo.current.opacity = 0.2 * Math.min(l, 1.4)
  })

  const bandes = [0.45, 1.15, 1.85]

  return (
    <group position={[0, HAUT_QUAI, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[RAYON_BAS + 0.1, RAYON_BAS + 0.14, 0.12, 40]} />
        <meshStandardMaterial color="#5d626d" roughness={0.9} />
      </mesh>

      <mesh position={[0, HAUT_TOUR / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[RAYON_HAUT, RAYON_BAS, HAUT_TOUR, 40]} />
        <meshStandardMaterial color="#eef0f4" roughness={0.6} />
      </mesh>
      {bandes.map((h) => (
        <mesh key={h} position={[0, h, 0]} castShadow>
          <cylinderGeometry args={[rayonA(h + 0.17) + 0.006, rayonA(h - 0.17) + 0.006, 0.34, 40, 1, true]} />
          <meshStandardMaterial color="#c2413b" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0.0, 0.32, rayonA(0.32) - 0.02]} rotation={[-0.06, 0, 0]}>
        <boxGeometry args={[0.16, 0.26, 0.06]} />
        <meshStandardMaterial color="#2b3247" roughness={0.8} />
      </mesh>

      <mesh position={[0, HAUT_TOUR + 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.4, 0.06, 40]} />
        <meshStandardMaterial color="#262c3a" roughness={0.7} />
      </mesh>
      <mesh position={[0, HAUT_TOUR + 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.012, 6, 40]} />
        <meshStandardMaterial color="#262c3a" />
      </mesh>

      <mesh position={[0, HAUT_TOUR + 0.3, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.46, 24]} />
        <meshStandardMaterial ref={verre} color="#fff0b0" emissive="#ffd75e" emissiveIntensity={3} roughness={0.2} toneMapped={false} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.25, HAUT_TOUR + 0.3, Math.sin(a) * 0.25]}>
            <boxGeometry args={[0.025, 0.46, 0.025]} />
            <meshStandardMaterial color="#262c3a" />
          </mesh>
        )
      })}
      <mesh position={[0, HAUT_TOUR + 0.7, 0]} castShadow>
        <coneGeometry args={[0.34, 0.34, 24]} />
        <meshStandardMaterial color="#8e2e2a" roughness={0.6} />
      </mesh>
      <mesh position={[0, HAUT_TOUR + 0.9, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#262c3a" />
      </mesh>

      <mesh position={[0, HAUT_TOUR + 0.3, 0]}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshBasicMaterial ref={halo} color="#ffd75e" transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      <pointLight ref={ampoule} position={[0, HAUT_TOUR + 0.3, 0]} color="#ffd98a" intensity={6} distance={9} decay={1.2} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.002} />

      <group ref={rotation} position={[0, Y_LANTERNE - HAUT_QUAI, 0]}>
        <mesh position={[(Math.cos(PENTE) * LONGUEUR) / 2, (-Math.sin(PENTE) * LONGUEUR) / 2, 0]} rotation={[0, 0, Math.PI / 2 - PENTE]}>
          <coneGeometry args={[LONGUEUR * Math.tan(OUVERTURE), LONGUEUR, 32, 1, true]} />
          <meshBasicMaterial ref={faisceau} color="#fff1a8" alphaMap={degrade} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <spotLight ref={projecteur} color="#fff1b8" intensity={40} distance={16} angle={OUVERTURE * 1.15} penumbra={0.6} decay={1.3} />
        <object3D ref={viseur} position={[PORTEE, -(Y_LANTERNE - 0.2), 0]} />
      </group>
    </group>
  )
}
