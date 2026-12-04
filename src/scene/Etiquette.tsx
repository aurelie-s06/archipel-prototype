import { useEffect, useMemo } from 'react'
import { textureTexte } from './textures'

interface Props {
  texte: string
  position: [number, number, number]
  largeur: number
  couleur?: string
  opacite?: number
  rotation?: number
  fond?: string
}

export default function Etiquette({ texte, position, largeur, couleur = '#ffffff', opacite = 1, rotation = 0, fond }: Props) {
  const texture = useMemo(() => textureTexte(texte, { couleur, fond }), [texte, couleur, fond])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotation]} renderOrder={2}>
      <planeGeometry args={[largeur, largeur / 4]} />
      <meshBasicMaterial map={texture} transparent opacity={opacite} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
