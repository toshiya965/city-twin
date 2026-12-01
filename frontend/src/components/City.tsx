import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { skyAt } from '../sky'
import type { Building } from '../types'

type Props = {
  hour: number
  buildings: Building[]
  colorOf: (b: Building) => string
  selectedId: number | null
  onSelect: (id: number | null) => void
}

// 3D空間の表示だけを担当する
export function City({ hour, buildings, colorOf, selectedId, onSelect }: Props) {
  const sky = skyAt(hour)

  return (
    <Canvas camera={{ position: [18, 18, 18] }}>
      <color attach="background" args={[sky.background]} />
      <ambientLight intensity={sky.ambientIntensity} />
      <directionalLight
        position={sky.sunPosition}
        color={sky.sunColor}
        intensity={sky.sunIntensity}
      />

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
