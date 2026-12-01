import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { Building } from '../types'

type Props = {
  buildings: Building[]
  colorOf: (b: Building) => string
  selectedId: number | null
  onSelect: (id: number | null) => void
}

// 3D空間の表示だけを担当する
export function City({ buildings, colorOf, selectedId, onSelect }: Props) {
  return (
    <Canvas camera={{ position: [18, 18, 18] }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} />

      {/* 地面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={() => onSelect(null)}>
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
            onSelect(b.id)
          }}
        >
          <boxGeometry args={[2, b.height, 2]} />
          <meshStandardMaterial
            color={colorOf(b)}
            emissive={b.id === selectedId ? '#ffffff' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}

      <OrbitControls />
    </Canvas>
  )
}
