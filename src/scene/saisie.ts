import type { ThreeEvent } from '@react-three/fiber'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGlisse, type Glisse } from '../glisse'
import { useJeu } from '../store'

type Controles = { enabled: boolean } | null
type SansPosition<T> = T extends unknown ? Omit<T, 'x' | 'z' | 'dx' | 'dz'> : never

export const PLAN_GLISSE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3)
export const depart = { x: 0, y: 0 }
const point = new THREE.Vector3()

export function useSaisie() {
  const controles = useThree((e) => e.controls) as unknown as Controles

  return (e: ThreeEvent<PointerEvent>, glisse: SansPosition<Glisse>, centre?: { x: number; z: number }) => {
    const jeu = useJeu.getState()
    if (jeu.tirage || jeu.miseEnPlace) return
    e.stopPropagation()
    if (!e.ray.intersectPlane(PLAN_GLISSE, point)) point.copy(e.point)
    if (controles) controles.enabled = false
    depart.x = e.nativeEvent.clientX
    depart.y = e.nativeEvent.clientY
    document.body.style.cursor = 'grabbing'
    useGlisse.getState().saisir({
      ...glisse,
      x: point.x,
      z: point.z,
      dx: centre ? centre.x - point.x : 0,
      dz: centre ? centre.z - point.z : 0,
    } as Glisse)
  }
}

export const survol = {
  onPointerOver: (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (!useGlisse.getState().glisse) document.body.style.cursor = 'grab'
  },
  onPointerOut: () => {
    if (!useGlisse.getState().glisse) document.body.style.cursor = ''
  },
}
