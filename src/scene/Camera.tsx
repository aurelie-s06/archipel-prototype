import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useJeu, type Vue } from '../store'

const POSITIONS: Record<Vue, THREE.Vector3> = {
  table: new THREE.Vector3(0, 10, 12.5),
  dessus: new THREE.Vector3(0, 17, 0.01),
}
const CENTRE = new THREE.Vector3(0, 0, 0)
const LIMITE_MIN = new THREE.Vector3(-6, 0, -6)
const LIMITE_MAX = new THREE.Vector3(6, 0, 6)

export default function Camera() {
  const controles = useRef<OrbitControlsImpl>(null)
  const camera = useThree((e) => e.camera)
  const vue = useJeu((e) => e.vue)
  const demandeVue = useJeu((e) => e.demandeVue)
  const enTransition = useRef(false)

  useEffect(() => {
    camera.position.copy(POSITIONS.table)
  }, [camera])

  useEffect(() => {
    if (demandeVue > 0) enTransition.current = true
  }, [demandeVue])

  useFrame((_, dt) => {
    const c = controles.current
    if (!enTransition.current || !c) return
    const t = 1 - Math.exp(-dt * 5)
    camera.position.lerp(POSITIONS[vue], t)
    c.target.lerp(CENTRE, t)
    c.update()
    if (camera.position.distanceTo(POSITIONS[vue]) < 0.02 && c.target.distanceTo(CENTRE) < 0.02) enTransition.current = false
  })

  return (
    <OrbitControls
      ref={controles}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={4}
      maxDistance={24}
      maxPolarAngle={Math.PI / 2.25}
      zoomToCursor
      screenSpacePanning={false}
      onStart={() => {
        enTransition.current = false
      }}
      onChange={() => {
        const c = controles.current
        if (c) c.target.clamp(LIMITE_MIN, LIMITE_MAX)
      }}
    />
  )
}
