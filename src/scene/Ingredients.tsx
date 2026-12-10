import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INGREDIENTS, type Ingredient } from '../data'
import { useGlisse } from '../glisse'
import { IconeDessin } from '../longuevue/Objectif'
import { EMPLACEMENTS_RITUEL, EPAISSEUR_CARTE, HAUTEUR_CARTE, LARGEUR_CARTE, MARCHE, type EmplacementRituel } from '../plateau'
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
    () => textureIngredient({ icone: renderToStaticMarkup(<IconeDessin icone={ingredient.icone} />), nom: ingredient.nom, lettre: ingredient.lettre }),
    [ingredient]
  )
  useEffect(() => () => texture.dispose(), [texture])

  const cible: [number, number, number] = glisse
    ? [glisse.x + glisse.dx, HAUTEUR_LEVEE, glisse.z + glisse.dz]
    : [etat.x, EPAISSEUR_CARTE / 2 + 0.01 + (etat.place ? 0.004 : 0) + (etat.ordre % 20) * 0.0005, etat.z]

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
      <mesh castShadow receiveShadow onPointerDown={(e) => saisir(e, { type: 'ingredient', id: ingredient.id }, { x: etat.x, z: etat.z })} {...survol}>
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

export default function Ingredients() {
  const ingredients = useJeu((e) => e.ingredients)
  return (
    <group>
      <mesh position={[MARCHE.x, 0.004, MARCHE.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[MARCHE.largeur, MARCHE.profondeur]} />
        <meshStandardMaterial color="#2a1c10" transparent opacity={0.35} roughness={1} />
      </mesh>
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
