import { useMemo } from 'react'
import * as THREE from 'three'
import { BRUME_QUAI, DISTANCE_ILE, ENCOCHES, HAUT_ILE, HAUT_MER, HAUT_QUAI, ILES, PLACES_QUAI, RAYON_ILE, RAYON_MER, RAYON_QUAI, type IlePlateau } from '../plateau'
import Etiquette from './Etiquette'


function contourIle(rayon: number, graine: number) {
  const forme = new THREE.Shape()
  const points = 48
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2
    const r = rayon * (1 + 0.06 * Math.sin(3 * a + graine) + 0.04 * Math.sin(5 * a + graine * 2.3) + 0.025 * Math.sin(9 * a + graine * 0.7))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) forme.moveTo(x, y)
    else forme.lineTo(x, y)
  }
  return forme
}

function Mer() {
  return (
    <mesh position={[0, HAUT_MER / 2, 0]} receiveShadow>
      <cylinderGeometry args={[RAYON_MER, RAYON_MER, HAUT_MER, 96]} />
      <meshStandardMaterial color="#1c4a66" roughness={0.75} metalness={0.05} />
    </mesh>
  )
}

function Ile({ ile, graine }: { ile: IlePlateau; graine: number }) {
  const geometries = useMemo(() => {
    const plage = new THREE.ExtrudeGeometry(contourIle(RAYON_ILE * 1.07, graine), { depth: 0.08, bevelEnabled: false, curveSegments: 4 })
    const terre = new THREE.ExtrudeGeometry(contourIle(RAYON_ILE, graine), {
      depth: HAUT_ILE - HAUT_MER - 0.04,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 4,
    })
    return { plage, terre }
  }, [graine])

  const couleurCase = useMemo(() => new THREE.Color(ile.couleur).lerp(new THREE.Color('#ffffff'), 0.45), [ile.couleur])
  const distanceNom = 6.25

  return (
    <group>
      <group position={[ile.x, HAUT_MER, ile.z]} rotation={[-Math.PI / 2, 0, -ile.angle]}>
        <mesh geometry={geometries.plage} receiveShadow>
          <meshStandardMaterial color="#d8c49a" roughness={0.95} />
        </mesh>
        <mesh geometry={geometries.terre} castShadow receiveShadow>
          <meshStandardMaterial color={ile.couleur} roughness={0.8} />
        </mesh>
      </group>

      {ile.cases.map((c) => {
        const pont = c.court === 'Pont'
        return (
          <group key={c.id} position={[c.x, HAUT_ILE, c.z]}>
            <mesh position={[0, 0.02, 0]} receiveShadow>
              <cylinderGeometry args={[0.3, 0.32, 0.04, 40]} />
              <meshStandardMaterial color={pont ? '#b98d5a' : couleurCase} roughness={0.7} />
            </mesh>
            <Etiquette texte={c.court} position={[0, 0.045, 0]} largeur={pont ? 0.5 : 0.8} couleur="#1f2433" opacite={0.75} />
          </group>
        )
      })}

      <Etiquette
        texte={ile.nom}
        position={[Math.cos(ile.angle) * distanceNom, HAUT_MER + 0.01, Math.sin(ile.angle) * distanceNom]}
        largeur={2.1}
        rotation={Math.PI / 2 - ile.angle}
        couleur={ile.couleur}
        fond="rgba(11, 17, 32, 0.72)"
      />
    </group>
  )
}

function Pont({ angle }: { angle: number }) {
  const debut = RAYON_QUAI - 0.15
  const fin = DISTANCE_ILE - RAYON_ILE * 0.85
  const longueur = fin - debut
  const milieu = (debut + fin) / 2
  const planches = 9
  const pas = longueur / planches

  return (
    <group position={[Math.cos(angle) * milieu, 0, Math.sin(angle) * milieu]} rotation={[0, -angle, 0]}>
      {Array.from({ length: planches }, (_, i) => (
        <mesh key={i} position={[-longueur / 2 + pas * (i + 0.5), HAUT_QUAI - 0.03, 0]} rotation={[0, (i % 3 - 1) * 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[pas * 0.86, 0.05, 0.62]} />
          <meshStandardMaterial color={i % 2 ? '#8a5a32' : '#7a4e2a'} roughness={0.85} />
        </mesh>
      ))}
      {[-0.34, 0.34].map((z) => (
        <group key={z}>
          <mesh position={[0, HAUT_QUAI + 0.16, z]} castShadow>
            <boxGeometry args={[longueur, 0.04, 0.04]} />
            <meshStandardMaterial color="#5c3a1e" roughness={0.9} />
          </mesh>
          {[-0.5, 0, 0.5].map((t) => (
            <mesh key={t} position={[t * longueur * 0.9, (HAUT_QUAI + 0.18) / 2, z]} castShadow>
              <cylinderGeometry args={[0.035, 0.035, HAUT_QUAI + 0.18, 8]} />
              <meshStandardMaterial color="#4f3219" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Quai() {
  return (
    <group>
      <mesh position={[0, HAUT_QUAI / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[RAYON_QUAI, RAYON_QUAI + 0.12, HAUT_QUAI, 64]} />
        <meshStandardMaterial color="#8b909b" roughness={0.9} />
      </mesh>
      <mesh position={[0, HAUT_QUAI + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[RAYON_QUAI - 0.14, RAYON_QUAI - 0.08, 64]} />
        <meshStandardMaterial color="#6f7480" roughness={0.9} />
      </mesh>
      {ENCOCHES.map((e) => (
        <group key={e.id} position={[e.x, HAUT_QUAI, e.z]}>
          <mesh position={[0, 0.006, 0]} receiveShadow>
            <boxGeometry args={[0.34, 0.012, 0.34]} />
            <meshStandardMaterial color="#2b2f38" roughness={1} />
          </mesh>
        </group>
      ))}
      {PLACES_QUAI.map((p) => (
        <mesh key={p.id} position={[p.x, HAUT_QUAI + 0.006, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.17, 0.21, 40]} />
          <meshStandardMaterial color="#c9ccd3" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[BRUME_QUAI.x, HAUT_QUAI + 0.006, BRUME_QUAI.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.21, 40]} />
        <meshStandardMaterial color="#6b707b" roughness={0.9} />
      </mesh>
    </group>
  )
}

export default function Plateau() {
  return (
    <group>
      <Mer />
      {ILES.map((ile, i) => (
        <group key={ile.id}>
          <Pont angle={ile.angle} />
          <Ile ile={ile} graine={i * 1.7 + 0.4} />
        </group>
      ))}
      <Quai />
    </group>
  )
}
