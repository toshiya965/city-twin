import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { skyAt } from '../sky'
import type { Building, BuildingLook } from '../types'
import { BuildingModel } from './city/BuildingModel'
import { Clouds } from './city/Clouds'
import { Ground } from './city/Ground'

type Props = {
  hour: number
  cloudCover: number
  buildings: Building[]
  lookOf: (b: Building, night: number) => BuildingLook // 壁・窓の色と光の強さ
  selectedId: number | null
  onSelect: (id: number | null) => void
}

// 3D空間の表示だけを担当する
export function City({ hour, cloudCover, buildings, lookOf, selectedId, onSelect }: Props) {
  const sky = skyAt(hour, cloudCover)

  return (
    <Canvas shadows="percentage" camera={{ position: [18, 18, 18] }}>
      <color attach="background" args={[sky.background]} />
      <ambientLight intensity={sky.ambientIntensity} />
      <directionalLight
        position={sky.sunPosition}
        color={sky.sunColor}
        intensity={sky.sunIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
      />

      {/* 地面。クリックすると選択を解除する */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={() => onSelect(null)} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#46524a" roughness={1} />
      </mesh>
      <Ground />
      <Clouds cover={cloudCover} hour={hour} />

      {buildings.map((b) => (
        <group
          key={b.id}
          position={[b.x, 0, b.z]}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(b.id)
          }}
        >
          <BuildingModel
            building={b}
            look={lookOf(b, sky.night)}
            selected={b.id === selectedId}
          />
        </group>
      ))}

      <OrbitControls maxPolarAngle={Math.PI / 2.1} />
    </Canvas>
  )
}
