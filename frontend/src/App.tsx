import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

function App() {
  return (
    <Canvas camera={{ position: [4, 4, 4] }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} />

      <mesh>
        <boxGeometry args={[2, 2, 1]} />
        <meshStandardMaterial color="tomato" />
      </mesh>

      <OrbitControls />
    </Canvas>
  )
}

export default App
