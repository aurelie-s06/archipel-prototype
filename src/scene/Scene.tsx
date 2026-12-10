import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Ambiance from './Ambiance'
import Camera from './Camera'
import Cartes from './Cartes'
import CartesPouvoir from './CartesPouvoir'
import Fragments from './Fragments'
import Marques from './Marques'
import Figurines from './Figurines'
import Glisseur from './Glisseur'
import Ingredients from './Ingredients'
import Jetons from './Jetons'
import Phare from './Phare'
import Plateau from './Plateau'
import Table from './Table'

export default function Scene() {
  return (
    <Canvas
      className="scene"
      shadows
      dpr={[1, 2]}
      camera={{ fov: 42, near: 0.1, far: 120, position: [0, 13, 16.8] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <color attach="background" args={['#0b1120']} />
      <Ambiance />

      <hemisphereLight args={['#b9c8ff', '#2a1a10', 0.9]} />
      <directionalLight
        position={[-6, 12, 5]}
        intensity={1.3}
        color="#cdd8ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />

      <Table />
      <Plateau />
      <Phare />
      <Jetons />
      <Figurines />
      <Cartes />
      <CartesPouvoir />
      <Ingredients />
      <Fragments />
      <Glisseur />
      <Marques />
      <Camera />
    </Canvas>
  )
}
