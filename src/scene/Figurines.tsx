import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HEROS, type Heros, type HerosId } from '../data'
import { useGlisse } from '../glisse'
import { EMPLACEMENTS, EPAISSEUR_JETON } from '../plateau'
import { useJeu } from '../store'
import { survol, useSaisie } from './saisie'

const HAUTEUR_LEVEE = 0.55

function Pion({ heros, cible }: { heros: Heros; cible: [number, number, number] }) {
  const groupe = useRef<THREE.Group>(null)
  const vecteur = useMemo(() => new THREE.Vector3(), [])
  const saisir = useSaisie()
  const couleur = useMemo(() => new THREE.Color(heros.couleur), [heros.couleur])
  const sombre = useMemo(() => couleur.clone().multiplyScalar(0.6), [couleur])

  useLayoutEffect(() => {
    groupe.current?.position.set(...cible)
  }, [])

  useFrame((_, dt) => {
    if (!groupe.current) return
    vecteur.set(...cible)
    groupe.current.position.lerp(vecteur, 1 - Math.exp(-dt * 16))
  })

  return (
    <group
      ref={groupe}
      onPointerDown={(e) => saisir(e, { type: 'figurine', id: heros.id, x: 0, z: 0 })}
      {...survol}
    >
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.06, 32]} />
        <meshStandardMaterial color={sombre} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.13, 0.32, 32]} />
        <meshStandardMaterial color={couleur} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.39, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.03, 32]} />
        <meshStandardMaterial color={sombre} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.49, 0]} castShadow>
        <sphereGeometry args={[0.1, 24, 24]} />
        <meshStandardMaterial color={couleur} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.65, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Figurines() {
  const figurines = useJeu((e) => e.figurines)
  const jetons = useJeu((e) => e.jetons)
  const glisse = useGlisse((e) => e.glisse)

  const enMain = glisse?.type === 'figurine' ? glisse.id : null
  const origineJeton = glisse?.type === 'jeton' ? glisse.origine : null

  const positions = useMemo(() => {
    const parPlace = new Map<string, HerosId[]>()
    for (const h of HEROS) {
      if (h.id === enMain) continue
      const place = figurines[h.id]
      parPlace.set(place, [...(parPlace.get(place) ?? []), h.id])
    }
    const resultat = {} as Record<HerosId, [number, number, number]>
    for (const [place, liste] of parPlace) {
      const e = EMPLACEMENTS[place]
      const pile = (jetons[place] ?? 0) - (origineJeton === place ? 1 : 0)
      liste.forEach((id, i) => {
        const angle = (i / liste.length) * Math.PI * 2 + Math.PI / 4
        const ecart = liste.length > 1 ? 0.15 : 0
        resultat[id] = [e.x + Math.cos(angle) * ecart, e.y + pile * EPAISSEUR_JETON, e.z + Math.sin(angle) * ecart]
      })
    }
    return resultat
  }, [figurines, jetons, enMain, origineJeton])

  return (
    <group>
      {HEROS.map((h) => {
        const cible: [number, number, number] =
          h.id === enMain && glisse ? [glisse.x, HAUTEUR_LEVEE, glisse.z] : positions[h.id]
        return <Pion key={h.id} heros={h} cible={cible} />
      })}
    </group>
  )
}
