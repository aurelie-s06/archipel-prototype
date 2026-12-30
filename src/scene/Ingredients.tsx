import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INGREDIENTS, type Ingredient } from '../data'
import { useGlisse } from '../glisse'
import { IconeDessin } from '../longuevue/Objectif'
import { EMPLACEMENTS_RITUEL, EPAISSEUR_CARTE, HAUTEUR_CARTE, LARGEUR_CARTE, MARCHE, PILE_LETTRES, type EmplacementRituel } from '../plateau'
import { useJeu, type EtatIngredient } from '../store'
import Etiquette from './Etiquette'
import { survol, useSaisie } from './saisie'
import { textureEmplacement, textureIngredient } from './textures'

const HAUTEUR_LEVEE = 0.45
const CHIFFRES = ['I', 'II', 'III']

function angleVers(actuel: number, cible: number) {
  let delta = (cible - actuel) % (Math.PI * 2)
  if (delta > Math.PI) delta -= Math.PI * 2
  if (delta < -Math.PI) delta += Math.PI * 2
  return actuel + delta
}

function CarteIngredient({ ingredient, etat }: { ingredient: Ingredient; etat: EtatIngredient }) {
  const saisir = useSaisie()
  const glisse = useGlisse((e) => (e.glisse?.type === 'ingredient' && e.glisse.id === ingredient.id ? e.glisse : null))
  const groupe = useRef<THREE.Group>(null)
  const vecteur = useMemo(() => new THREE.Vector3(), [])
  const texture = useMemo(
    () => textureIngredient({ icone: renderToStaticMarkup(<IconeDessin icone={ingredient.icone} />), nom: ingredient.nom, trait: ingredient.trait }),
    [ingredient]
  )
  useEffect(() => () => texture.dispose(), [texture])

  const cible: [number, number, number] = glisse
    ? [glisse.x + glisse.dx, HAUTEUR_LEVEE, glisse.z + glisse.dz]
    : [etat.x, EPAISSEUR_CARTE / 2 + 0.01 + (etat.place ? 0.004 : 0) + (etat.ordre % 20) * 0.0005, etat.z]

  const enVol = () => Boolean(groupe.current && Math.hypot(groupe.current.position.x - etat.x, groupe.current.position.z - etat.z) > 0.3)

  useLayoutEffect(() => {
    if (!groupe.current) return
    groupe.current.position.set(...cible)
    groupe.current.rotation.y = etat.rot
  }, [])

  useFrame((_, dt) => {
    const g = groupe.current
    if (!g) return
    const t = 1 - Math.exp(-dt * 12)
    g.position.lerp(vecteur.set(...cible), t)
    g.rotation.y += (angleVers(g.rotation.y, etat.rot) - g.rotation.y) * t
  })

  return (
    <group ref={groupe}>
      <mesh castShadow receiveShadow onPointerDown={(e) => !enVol() && saisir(e, { type: 'ingredient', id: ingredient.id }, { x: etat.x, z: etat.z })} {...survol}>
        <boxGeometry args={[LARGEUR_CARTE, EPAISSEUR_CARTE, HAUTEUR_CARTE]} />
        <meshStandardMaterial attach="material-0" color="#d9c9a3" />
        <meshStandardMaterial attach="material-1" color="#d9c9a3" />
        <meshStandardMaterial attach="material-2" map={texture} roughness={0.8} />
        <meshStandardMaterial attach="material-3" color="#6b4a2a" roughness={0.8} />
        <meshStandardMaterial attach="material-4" color="#d9c9a3" />
        <meshStandardMaterial attach="material-5" color="#d9c9a3" />
      </mesh>
    </group>
  )
}

function Emplacement({ place }: { place: EmplacementRituel }) {
  const texture = useMemo(() => textureEmplacement(CHIFFRES[place.numero - 1]), [place.numero])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[place.x, 0.006, place.z]} rotation={[-Math.PI / 2, 0, place.rot]} receiveShadow>
      <planeGeometry args={[LARGEUR_CARTE + 0.1, HAUTEUR_CARTE + 0.1]} />
      <meshStandardMaterial map={texture} transparent roughness={1} depthWrite={false} />
    </mesh>
  )
}

function Etal() {
  const bords: [number, number, number, number][] = [
    [0, -MARCHE.profondeur / 2, MARCHE.largeur + 0.24, 0.12],
    [0, MARCHE.profondeur / 2, MARCHE.largeur + 0.24, 0.12],
    [-MARCHE.largeur / 2, 0, 0.12, MARCHE.profondeur],
    [MARCHE.largeur / 2, 0, 0.12, MARCHE.profondeur],
  ]
  return (
    <group position={[MARCHE.x, 0, MARCHE.z]}>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[MARCHE.largeur, MARCHE.profondeur]} />
        <meshStandardMaterial color="#3a2614" roughness={1} />
      </mesh>
      {bords.map(([x, z, l, p], i) => (
        <mesh key={i} position={[x, 0.04, z]} castShadow receiveShadow>
          <boxGeometry args={[l, 0.08, p]} />
          <meshStandardMaterial color="#7a5230" roughness={0.8} />
        </mesh>
      ))}
      {[-1, 1].map((c) =>
        [-1, 1].map((r) => (
          <mesh key={`${c}${r}`} position={[(c * MARCHE.largeur) / 2, 0.12, (r * MARCHE.profondeur) / 2]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.24, 12]} />
            <meshStandardMaterial color="#5c3b1f" roughness={0.8} />
          </mesh>
        ))
      )}
    </group>
  )
}

function PileLettres() {
  return (
    <group position={[PILE_LETTRES.x, 0, PILE_LETTRES.z]}>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 2.1) * 0.02, EPAISSEUR_CARTE * (i + 0.5), Math.cos(i * 1.7) * 0.02]} rotation={[0, Math.sin(i) * 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[LARGEUR_CARTE, EPAISSEUR_CARTE, HAUTEUR_CARTE]} />
          <meshStandardMaterial color={i % 2 ? '#e9dfc6' : '#ddd1b4'} roughness={0.9} />
        </mesh>
      ))}
      <Etiquette texte="A–Z" position={[0, EPAISSEUR_CARTE * 14 + 0.004, 0]} largeur={0.8} couleur="#3b2a12" rotation={0} />
      <Etiquette texte="Lettres" position={[0, 0.01, HAUTEUR_CARTE / 2 + 0.25]} largeur={1.4} couleur="#e9d9b4" rotation={0} />
    </group>
  )
}

export default function Ingredients() {
  const ingredients = useJeu((e) => e.ingredients)
  return (
    <group>
      <Etal />
      <PileLettres />
      <Etiquette texte="Marché" position={[MARCHE.x, 0.01, MARCHE.z - MARCHE.profondeur / 2 - 0.3]} largeur={2.4} couleur="#e9d9b4" rotation={0} />
      {EMPLACEMENTS_RITUEL.map((p) => (
        <Emplacement key={p.id} place={p} />
      ))}
      {INGREDIENTS.map((ing) => (
        <CarteIngredient key={ing.id} ingredient={ing} etat={ingredients[ing.id]} />
      ))}
    </group>
  )
}
