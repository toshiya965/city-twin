import { Edges } from '@react-three/drei'
import { useFacade } from './textures'

type Vec3 = [number, number, number]

const FLOOR_HEIGHT = 1 // 1階分の高さ
const WINDOW_LIGHT = '#ffd89a' // 窓明かりの色

// 影を落とし、影を受ける、色つきの箱
export function Box(props: {
  size: Vec3
  position: Vec3
  color: string
  rotation?: Vec3
  roughness?: number
  metalness?: number
}) {
  return (
    <mesh position={props.position} rotation={props.rotation} castShadow receiveShadow>
      <boxGeometry args={props.size} />
      <meshStandardMaterial
        color={props.color}
        roughness={props.roughness ?? 0.85}
        metalness={props.metalness ?? 0}
      />
    </mesh>
  )
}

export function Cylinder(props: {
  radius: number
  height: number
  position: Vec3
  color: string
  radiusTop?: number
}) {
  return (
    <mesh position={props.position} castShadow receiveShadow>
      <cylinderGeometry args={[props.radiusTop ?? props.radius, props.radius, props.height, 16]} />
      <meshStandardMaterial color={props.color} roughness={0.8} />
    </mesh>
  )
}

// 木(幹と、2段の葉)
export function Tree({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const [x, y, z] = position
  return (
    <group position={[x, y, z]} scale={scale}>
      <Cylinder radius={0.06} height={0.35} position={[0, 0.175, 0]} color="#6b4a2f" />
      <mesh position={[0, 0.65, 0]} castShadow>
        <coneGeometry args={[0.32, 0.6, 8]} />
        <meshStandardMaterial color="#2f6b3a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.98, 0]} castShadow>
        <coneGeometry args={[0.24, 0.5, 8]} />
        <meshStandardMaterial color="#3d8a4a" roughness={0.9} />
      </mesh>
    </group>
  )
}

type BodyProps = {
  width: number // x方向
  depth: number // z方向
  height: number
  base?: number // 地面からの高さ(上に積むときに使う)
  offset?: [number, number] // 建物の中心からのずれ [x, z]
  tint: string // 壁と屋根を染める色(電力の色)
  glow: number // 窓の明るさ(0〜1)
  selected: boolean
}

// 窓つきの壁と屋根を持つ、建物の本体
export function Body({ width, depth, height, base = 0, offset = [0, 0], tint, glow, selected }: BodyProps) {
  const floors = Math.max(1, Math.round(height / FLOOR_HEIGHT))
  const facadeX = useFacade(Math.max(1, Math.round(depth * 1.5)), floors) // x方向を向く面
  const facadeZ = useFacade(Math.max(1, Math.round(width * 1.5)), floors) // z方向を向く面

  const wall = (facade: ReturnType<typeof useFacade>, index: number) => (
    <meshStandardMaterial
      key={index}
      attach={`material-${index}`}
      map={facade.map}
      color={tint}
      roughness={0.8}
      emissive={WINDOW_LIGHT}
      emissiveMap={facade.emissiveMap}
      emissiveIntensity={glow * 1.6}
    />
  )

  return (
    <mesh position={[offset[0], base + height / 2, offset[1]]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      {/* 面の順番: +x, -x, 屋根, 底, +z, -z */}
      {wall(facadeX, 0)}
      {wall(facadeX, 1)}
      <meshStandardMaterial attach="material-2" color={tint} roughness={0.9} />
      <meshStandardMaterial attach="material-3" color="#222" />
      {wall(facadeZ, 4)}
      {wall(facadeZ, 5)}
      {selected && <Edges color="#ffffff" lineWidth={2} />}
    </mesh>
  )
}

// 選択中に、薄い建物の輪郭を光らせる(本体を持たない建物用)
export function Outline({ size, position, selected }: { size: Vec3; position: Vec3; selected: boolean }) {
  return selected ? (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial visible={false} />
      <Edges color="#ffffff" lineWidth={2} />
    </mesh>
  ) : null
}
