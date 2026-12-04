import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PLATEAU_DE } from '../plateau'
import { useJeu } from '../store'
import Etiquette from './Etiquette'
import { textureFaceDe } from './textures'

const TAILLE = 0.5
const DUREE = 1.4
const VALEURS_FACES = [3, 4, 1, 6, 2, 5]

const ORIENTATIONS: Record<number, THREE.Quaternion> = {
  1: new THREE.Quaternion(),
  6: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI),
  3: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2),
  4: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2),
  2: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2),
  5: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
}

const HAUT = new THREE.Vector3(0, 1, 0)

interface Animation {
  debut: number
  q0: THREE.Quaternion
  q1: THREE.Quaternion
  axe: THREE.Vector3
  tours: number
  depart: THREE.Vector3
  arrivee: THREE.Vector3
}

export default function De() {
  const de = useJeu((e) => e.de)
  const resoudreDe = useJeu((e) => e.resoudreDe)
  const cube = useRef<THREE.Mesh>(null)
  const animation = useRef<Animation | null>(null)
  const tourne = useMemo(() => new THREE.Quaternion(), [])
  const textures = useMemo(() => VALEURS_FACES.map((v) => textureFaceDe(v)), [])
  const couleurPlateau = de.type === 'ombre' ? '#2a1f42' : '#1d2436'

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  useEffect(() => {
    if (!de.roule || !cube.current) return
    const lacet = new THREE.Quaternion().setFromAxisAngle(HAUT, Math.random() * Math.PI * 2)
    const arrivee = new THREE.Vector3(PLATEAU_DE.x + (Math.random() - 0.5) * 0.5, TAILLE / 2, PLATEAU_DE.z + (Math.random() - 0.5) * 0.5)
    animation.current = {
      debut: performance.now(),
      q0: cube.current.quaternion.clone(),
      q1: lacet.multiply(ORIENTATIONS[de.face]),
      axe: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
      tours: 3 + Math.floor(Math.random() * 2),
      depart: cube.current.position.clone(),
      arrivee,
    }
  }, [de.id, de.roule, de.face])

  useFrame(() => {
    const a = animation.current
    const c = cube.current
    if (!a || !c) return
    const t = Math.min(1, (performance.now() - a.debut) / (DUREE * 1000))
    const doux = 1 - Math.pow(1 - t, 3)
    c.quaternion.slerpQuaternions(a.q0, a.q1, doux).multiply(tourne.setFromAxisAngle(a.axe, (1 - doux) * a.tours * Math.PI * 2))
    c.position.lerpVectors(a.depart, a.arrivee, doux)
    const saut = t < 0.65 ? 1.1 * Math.sin((Math.PI * t) / 0.65) : 0.18 * Math.sin((Math.PI * (t - 0.65)) / 0.35)
    c.position.y = TAILLE / 2 + Math.max(0, saut)
    if (t >= 1) {
      animation.current = null
      resoudreDe()
    }
  })

  return (
    <group>
      <mesh position={[PLATEAU_DE.x, 0.01, PLATEAU_DE.z]} receiveShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.02, 48]} />
        <meshStandardMaterial color={couleurPlateau} roughness={1} />
      </mesh>
      <mesh ref={cube} position={[PLATEAU_DE.x, TAILLE / 2, PLATEAU_DE.z]} castShadow>
        <boxGeometry args={[TAILLE, TAILLE, TAILLE]} />
        {textures.map((t, i) => (
          <meshStandardMaterial key={i} attach={`material-${i}`} map={t} roughness={0.45} />
        ))}
      </mesh>
      <Etiquette texte="Dé" position={[PLATEAU_DE.x, 0.03, PLATEAU_DE.z + 1.1]} largeur={1.2} couleur="#c7cfdf" fond="rgba(11, 17, 32, 0.72)" />
    </group>
  )
}
