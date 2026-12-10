import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGlisse } from '../glisse'
import { EMPLACEMENTS, EMPLACEMENTS_RITUEL, ENCOCHES, EPAISSEUR_JETON, HAUT_QUAI, HAUTEUR_CARTE, LARGEUR_CARTE } from '../plateau'
import { useJeu } from '../store'
import { PLAN_GLISSE, depart } from './saisie'


export default function Glisseur() {
  const camera = useThree((e) => e.camera)
  const gl = useThree((e) => e.gl)
  const controles = useThree((e) => e.controls) as unknown as { enabled: boolean } | null
  const actif = useGlisse((e) => e.glisse !== null)

  useEffect(() => {
    if (!actif) {
      if (controles) controles.enabled = true
      return
    }
    const rayon = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const point = new THREE.Vector3()

    const bouger = (ev: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect()
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1)
      rayon.setFromCamera(ndc, camera)
      if (rayon.ray.intersectPlane(PLAN_GLISSE, point)) useGlisse.getState().bouger(point.x, point.z)
    }
    const lacher = (ev: PointerEvent) => {
      useGlisse.getState().lacher(Math.hypot(ev.clientX - depart.x, ev.clientY - depart.y) < 6)
      document.body.style.cursor = ''
    }

    window.addEventListener('pointermove', bouger)
    window.addEventListener('pointerup', lacher)
    window.addEventListener('pointercancel', lacher)
    return () => {
      window.removeEventListener('pointermove', bouger)
      window.removeEventListener('pointerup', lacher)
      window.removeEventListener('pointercancel', lacher)
    }
  }, [actif, camera, gl, controles])

  return <Surbrillance />
}

function Surbrillance() {
  const cible = useGlisse((e) => e.cible)
  const jetons = useJeu((e) => e.jetons)
  const anneau = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (anneau.current) anneau.current.scale.setScalar(1 + 0.08 * Math.sin(clock.elapsedTime * 6))
  })

  if (!cible) return null
  const rituel = EMPLACEMENTS_RITUEL.find((e) => e.id === cible)
  if (rituel)
    return (
      <mesh position={[rituel.x, 0.03, rituel.z]} rotation={[-Math.PI / 2, 0, rituel.rot]} renderOrder={3}>
        <planeGeometry args={[LARGEUR_CARTE + 0.12, HAUTEUR_CARTE + 0.12]} />
        <meshBasicMaterial color="#ffe27a" transparent opacity={0.35} depthTest={false} toneMapped={false} />
      </mesh>
    )
  const encoche = ENCOCHES.find((e) => e.id === cible)
  const place = encoche ? { ...encoche, y: HAUT_QUAI } : EMPLACEMENTS[cible]
  const rayon = encoche ? 0.28 : 0.36
  const y = place.y + (encoche ? 0 : (jetons[cible] ?? 0) * EPAISSEUR_JETON) + 0.02

  return (
    <mesh ref={anneau} position={[place.x, y, place.z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
      <ringGeometry args={[rayon - 0.05, rayon, 48]} />
      <meshBasicMaterial color="#ffe27a" transparent opacity={0.9} depthTest={false} toneMapped={false} />
    </mesh>
  )
}
