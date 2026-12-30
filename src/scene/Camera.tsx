import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { HerosId } from '../data'
import { ILES, MARCHE } from '../plateau'
import { useMoi } from '../reseau'
import { useJeu, type Vue } from '../store'

const REGARD = new THREE.Vector3()
const PLACE = new THREE.Vector3()

function cadrer(vue: Vue, moi: HerosId | null) {
  if (vue === 'marche') {
    REGARD.set(MARCHE.x, 0, 0.3)
    PLACE.set(MARCHE.x, 11, 5.5)
    return
  }
  if (!moi) {
    REGARD.set(0, 0, vue === 'dessus' ? 1 : 0.8)
    if (vue === 'dessus') PLACE.set(0, 21, 1.01)
    else PLACE.set(0, 15.6, 18.2)
    return
  }
  const ile = ILES.find((i) => i.id === moi)!
  const x = Math.cos(ile.angle)
  const z = Math.sin(ile.angle)
  const [regard, distance, hauteur] = vue === 'ile' ? [5.6, 14.6, 9.4] : vue === 'dessus' ? [0, 0.02, 26] : [0.6, 18.5, 15.5]
  REGARD.set(x * regard, 0, z * regard)
  PLACE.set(x * distance, hauteur, z * distance)
}

const LIMITE_MIN = new THREE.Vector3(-10, 0, -7)
const LIMITE_MAX = new THREE.Vector3(8, 0, 7)

export default function Camera() {
  const controles = useRef<OrbitControlsImpl>(null)
  const camera = useThree((e) => e.camera)
  const vue = useJeu((e) => e.vue)
  const demandeVue = useJeu((e) => e.demandeVue)
  const moi = useMoi()
  const enTransition = useRef(false)

  useEffect(() => {
    cadrer('table', null)
    camera.position.copy(PLACE)
  }, [camera])

  useEffect(() => {
    if (demandeVue > 0 || moi) enTransition.current = true
  }, [demandeVue, moi])

  useFrame((_, dt) => {
    const c = controles.current
    if (!enTransition.current || !c) return
    const t = 1 - Math.exp(-dt * 5)
    cadrer(vue, moi)
    camera.position.lerp(PLACE, t)
    c.target.lerp(REGARD, t)
    c.update()
    if (camera.position.distanceTo(PLACE) < 0.02 && c.target.distanceTo(REGARD) < 0.02) enTransition.current = false
  })

  return (
    <OrbitControls
      ref={controles}
      makeDefault
      target={[0, 0, 0.8]}
      enableDamping
      dampingFactor={0.08}
      minDistance={4}
      maxDistance={28}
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
