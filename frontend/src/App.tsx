import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { buildings } from './data/buildings'
import { kindStyles } from './data/kindStyles'
import { useState } from 'react'

function App() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selected = buildings.find((b) => b.id === selectedId)

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>

      {/* 建物情報の表示 */}
      <div style={{
        position: 'absolute',
        top: 16,
        left: 16,
        padding: '8px 12px',
        background: 'rgba(0, 0, 0, 0.6)',
        color: 'white',
        borderRadius: 6,
        zIndex: 10,
      }}>
        {selected
          ? `${selected.name} (${kindStyles[selected.kind].label})`
          : '建物をクリックしてください'}
      </div>

      {/* 3D空間 */}
      <Canvas camera={{ position: [18, 18, 18] }}>

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 20, 10]} />

        {/* 地面 */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={() => setSelectedId(null)}
        >
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#2b3a42" />
        </mesh>

        {/* 建物 */}
        {buildings.map((b) => (
          <mesh
            key={b.id}
            position={[b.x, b.height / 2, b.z]}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedId(b.id)
            }}
          >
            <boxGeometry args={[2, b.height, 2]} />

            <meshStandardMaterial
              color={kindStyles[b.kind].color}
              emissive={b.id === selectedId ? '#ffffff' : '#000000'}
              emissiveIntensity={0.4}
            />
          </mesh>
        ))}

        <OrbitControls />

      </Canvas>
    </div>
  )
}

export default App