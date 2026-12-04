import type { ThreeEvent } from '@react-three/fiber'
import { useThree } from '@react-three/fiber'
import { useGlisse, type Glisse } from '../glisse'

type Controles = { enabled: boolean } | null

export function useSaisie() {
  const controles = useThree((e) => e.controls) as unknown as Controles

  return (e: ThreeEvent<PointerEvent>, glisse: Glisse) => {
    e.stopPropagation()
    if (controles) controles.enabled = false
    document.body.style.cursor = 'grabbing'
    useGlisse.getState().saisir({ ...glisse, x: e.point.x, z: e.point.z })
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
