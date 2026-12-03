import type { Building } from '../../types'
import { Body, Box, Cylinder, Outline, Tree } from './parts'

type Props = {
  building: Building
  tint: string // 壁と屋根を染める色
  glow: number // 窓の明るさ(0〜1)
  selected: boolean
}

// 建物の種類ごとの形。高さは、DBの値(building.height)で決まる
export function BuildingModel({ building: b, tint, glow, selected }: Props) {
  const body = { tint, glow, selected }

  switch (b.kind_code) {
    case 'house':
      return (
        <>
          <Body width={2} depth={2} height={b.height} {...body} />
          {/* 傾斜屋根(4角すい)と煙突 */}
          <mesh position={[0, b.height + 0.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.6, 0.9, 4]} />
            <meshStandardMaterial color="#8a4b3a" roughness={0.9} />
          </mesh>
          <Box size={[0.25, 0.6, 0.25]} position={[0.5, b.height + 0.7, -0.4]} color="#6e6258" />
          <Box size={[0.4, 0.7, 0.05]} position={[0, 0.35, 1.01]} color="#4a3a30" />
          <Tree position={[1.05, 0, 1.05]} scale={0.8} />
        </>
      )

    case 'office': {
      // 低層の土台の上に、細い塔を載せる
      const podium = 1
      const tower = Math.max(1, b.height - podium)
      return (
        <>
          <Body width={2.4} depth={2.4} height={podium} {...body} />
          <Body width={1.8} depth={1.8} height={tower} base={podium} {...body} />
          <Box size={[1.9, 0.1, 1.9]} position={[0, b.height + 0.05, 0]} color="#5a626d" />
          <Box size={[0.5, 0.25, 0.4]} position={[0.4, b.height + 0.22, 0.3]} color="#8d96a1" />
          <Box size={[0.4, 0.2, 0.4]} position={[-0.4, b.height + 0.2, -0.3]} color="#8d96a1" />
          {b.height >= 5 && (
            <Cylinder radius={0.03} height={1} position={[0.6, b.height + 0.6, -0.6]} color="#c9ced6" />
          )}
        </>
      )
    }

    case 'shop':
      return (
        <>
          <Body width={2.4} depth={2.2} height={b.height} {...body} />
          <Box size={[1.6, 0.45, 0.12]} position={[0, b.height + 0.3, 0.9]} color="#d64545" />
          <Box size={[2.2, 0.08, 0.5]} position={[0, 1.1, 1.35]} color="#d64545" />
          <Box size={[0.9, 0.7, 0.05]} position={[0, 0.35, 1.11]} color="#2a3441" />
        </>
      )

    case 'hospital':
      return (
        <>
          <Body width={2.2} depth={2.2} height={b.height} {...body} />
          {/* 屋上の赤い十字 */}
          <Box size={[0.8, 0.05, 0.24]} position={[0, b.height + 0.03, 0]} color="#e53e3e" />
          <Box size={[0.24, 0.05, 0.8]} position={[0, b.height + 0.03, 0]} color="#e53e3e" />
          <Box size={[1.1, 0.08, 0.6]} position={[0, 1.15, 1.35]} color="#f4f5f7" />
          <Box size={[0.8, 0.8, 0.05]} position={[0, 0.4, 1.11]} color="#2a3441" />
        </>
      )

    case 'school':
      return (
        <>
          {/* L字の校舎、校庭、旗 */}
          <Body width={2.4} depth={1} height={b.height} offset={[0, -0.8]} {...body} />
          <Body width={1} depth={1.4} height={b.height} offset={[-0.7, 0.4]} {...body} />
          <Box size={[1.1, 0.03, 1.1]} position={[0.65, 0.05, 0.65]} color="#a8886a" roughness={1} />
          <Cylinder radius={0.03} height={1.6} position={[0.95, 0.8, 0.95]} color="#c9ced6" />
          <Box size={[0.4, 0.25, 0.02]} position={[1.15, 1.45, 0.95]} color="#e8e8e8" />
        </>
      )

    case 'park':
      return (
        <>
          <Box size={[2.4, 0.12, 2.4]} position={[0, 0.06, 0]} color={tint} roughness={1} />
          <Box size={[2.4, 0.02, 0.4]} position={[0, 0.13, 0]} color="#cfc4a6" roughness={1} />
          <Tree position={[-0.7, 0.12, -0.7]} />
          <Tree position={[0.7, 0.12, -0.6]} scale={1.1} />
          <Tree position={[-0.6, 0.12, 0.7]} scale={0.9} />
          <Tree position={[0.7, 0.12, 0.75]} />
          <Outline size={[2.4, 0.3, 2.4]} position={[0, 0.15, 0]} selected={selected} />
        </>
      )

    case 'solar':
      return (
        <>
          <Box size={[2.4, 0.1, 2.4]} position={[0, 0.05, 0]} color={tint} />
          {/* 傾けた太陽光パネルを3x3に並べる */}
          {[-0.75, 0, 0.75].flatMap((x) =>
            [-0.75, 0, 0.75].map((z) => (
              <Box
                key={`${x},${z}`}
                size={[0.62, 0.04, 0.5]}
                position={[x, 0.3, z]}
                rotation={[-0.5, 0, 0]}
                color="#1f3a6b"
                roughness={0.25}
                metalness={0.6}
              />
            )),
          )}
          <Outline size={[2.4, 0.8, 2.4]} position={[0, 0.4, 0]} selected={selected} />
        </>
      )

    case 'substation':
      return (
        <>
          <Box size={[2.4, 0.1, 2.4]} position={[0, 0.05, 0]} color={tint} />
          {/* 柵 */}
          <Box size={[2.4, 0.3, 0.03]} position={[0, 0.25, 1.19]} color="#cfd3d8" />
          <Box size={[2.4, 0.3, 0.03]} position={[0, 0.25, -1.19]} color="#cfd3d8" />
          <Box size={[0.03, 0.3, 2.4]} position={[1.19, 0.25, 0]} color="#cfd3d8" />
          <Box size={[0.03, 0.3, 2.4]} position={[-1.19, 0.25, 0]} color="#cfd3d8" />
          {/* 変圧器 */}
          <Box size={[0.7, 0.5, 0.5]} position={[-0.5, 0.35, 0.5]} color="#7a8591" />
          <Box size={[0.7, 0.5, 0.5]} position={[0.5, 0.35, 0.5]} color="#7a8591" />
          {[-0.7, -0.5, -0.3, 0.3, 0.5, 0.7].map((x) => (
            <Cylinder key={x} radius={0.05} height={0.25} position={[x, 0.72, 0.5]} color="#c9ced6" />
          ))}
          {/* 鉄塔 */}
          <Box size={[0.12, 2.2, 0.12]} position={[0, 1.2, -0.6]} color="#5b6572" />
          <Box size={[1.2, 0.08, 0.08]} position={[0, 2.1, -0.6]} color="#5b6572" />
          <Box size={[0.9, 0.08, 0.08]} position={[0, 1.7, -0.6]} color="#5b6572" />
          <Outline size={[2.4, 2.4, 2.4]} position={[0, 1.2, 0]} selected={selected} />
        </>
      )

    default:
      return <Body width={2} depth={2} height={b.height} {...body} />
  }
}
