import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FRAGMENTS, HEROS, type Fragment } from '../data'
import { useGlisse } from '../glisse'
import { ENCOCHES, HAUT_QUAI, hauteurSol } from '../plateau'
import { QUAI, rangDe, useJeu, type EtatFragment } from '../store'
import { survol, useSaisie } from './saisie'
import { textureFragment } from './textures'

const TAILLE = 0.28
const EPAISSEUR = 0.06

function Tuile({ fragment, etat }: { fragment: Fragment; etat: EtatFragment }) {
  const saisir = useSaisie()
  const glisse = useGlisse((e) => (e.glisse?.type === 'fragment' && e.glisse.id === fragment.id ? e.glisse : null))
  const groupe = useRef<THREE.Group>(null)
  const vecteur = useMemo(() => new THREE.Vector3(), [])
  const texture = useMemo(() => textureFragment(fragment.id, fragment.couleur), [fragment])
  useEffect(() => () => texture.dispose(), [texture])

  const encoche = ENCOCHES.find((e) => e.id === etat.encoche)
  const centre = encoche ? { x: encoche.x, z: encoche.z } : { x: etat.x, z: etat.z }
  const cible: [number, number, number] = glisse
    ? [glisse.x + glisse.dx, 0.5, glisse.z + glisse.dz]
    : encoche
      ? [encoche.x, HAUT_QUAI + 0.012, encoche.z]
      : [etat.x, hauteurSol(etat.x, etat.z) + EPAISSEUR / 2, etat.z]

  useLayoutEffect(() => {
    groupe.current?.position.set(...cible)
  }, [])

  useFrame((_, dt) => {
    groupe.current?.position.lerp(vecteur.set(...cible), 1 - Math.exp(-dt * 14))
  })

  return (
    <group
      ref={groupe}
      onPointerDown={(e) => {
        const jeu = useJeu.getState()
        if (jeu.ciblage) return
        if (rangDe(fragment.ile, jeu.figurines[fragment.ile]) !== QUAI) {
          e.stopPropagation()
          jeu.signaler(`${HEROS.find((h) => h.id === fragment.ile)!.nom} doit d'abord atteindre le Quai du Phare pour prendre ce fragment.`)
          return
        }
        saisir(e, { type: 'fragment', id: fragment.id }, centre)
      }}
      {...survol}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[TAILLE, EPAISSEUR, TAILLE]} />
        <meshStandardMaterial attach="material-0" color="#9cc0e3" roughness={0.3} />
        <meshStandardMaterial attach="material-1" color="#9cc0e3" roughness={0.3} />
        <meshStandardMaterial
          attach="material-2"
          map={texture}
          roughness={0.25}
          metalness={0.1}
          emissive={encoche ? '#ffe9a6' : '#000000'}
          emissiveIntensity={encoche ? 0.35 : 0}
        />
        <meshStandardMaterial attach="material-3" color="#9cc0e3" />
        <meshStandardMaterial attach="material-4" color="#9cc0e3" roughness={0.3} />
        <meshStandardMaterial attach="material-5" color="#9cc0e3" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.42, 0.3, 0.42]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Fragments() {
  const fragments = useJeu((e) => e.fragments)
  return (
    <group>
      {FRAGMENTS.map((f) => (
        <Tuile key={f.id} fragment={f} etat={fragments[f.id]} />
      ))}
    </group>
  )
}
