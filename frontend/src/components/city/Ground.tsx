import { useMemo } from 'react'
import { roadTexture } from './textures'
import { Box, Cylinder, Tree } from './parts'

// 建物は5間隔の格子(-10〜10)に置かれ、その間(±2.5, ±7.5, ±12.5)に道路が通る
const BLOCKS = [-10, -5, 0, 5, 10]
const ROADS = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]
const LENGTH = 30
const ROAD_WIDTH = 1.8
const SIDEWALK_WIDTH = 2.6
const FLAT: [number, number, number] = [-Math.PI / 2, 0, 0]

// 道路・歩道・交差点・各区画の敷地・中央の広場と空き地
export function Ground() {
  const texture = useMemo(() => {
    const t = roadTexture().clone()
    t.repeat.set(1, LENGTH / 2)
    t.needsUpdate = true
    return t
  }, [])

  return (
    <>
      {/* 区画の敷地 */}
      {BLOCKS.flatMap((x) =>
        BLOCKS.map((z) => (
          <mesh key={`${x},${z}`} position={[x, 0.03, z]} rotation={FLAT} receiveShadow>
            <planeGeometry args={[2.6, 2.6]} />
            <meshStandardMaterial color="#56624f" roughness={1} />
          </mesh>
        )),
      )}

      {/* 歩道と道路。縦(z方向)と横(x方向) */}
      {ROADS.flatMap((c) =>
        [0, 1].map((direction) => {
          const position: [number, number, number] =
            direction === 0 ? [c, 0, 0] : [0, 0, c]
          const rotation: [number, number, number] = [-Math.PI / 2, 0, direction === 0 ? 0 : Math.PI / 2]
          return (
            <group key={`${c},${direction}`} position={position}>
              <mesh position={[0, 0.005, 0]} rotation={rotation} receiveShadow>
                <planeGeometry args={[SIDEWALK_WIDTH, LENGTH]} />
                <meshStandardMaterial color="#7d8590" roughness={1} />
              </mesh>
              <mesh position={[0, 0.012, 0]} rotation={rotation} receiveShadow>
                <planeGeometry args={[ROAD_WIDTH, LENGTH]} />
                <meshStandardMaterial map={texture} roughness={0.95} />
              </mesh>
            </group>
          )
        }),
      )}

      {/* 交差点(破線が交わらないよう、無地で覆う) */}
      {ROADS.flatMap((x) =>
        ROADS.map((z) => (
          <mesh key={`${x},${z}`} position={[x, 0.016, z]} rotation={FLAT} receiveShadow>
            <planeGeometry args={[ROAD_WIDTH, ROAD_WIDTH]} />
            <meshStandardMaterial color="#2b3036" roughness={0.95} />
          </mesh>
        )),
      )}

      {/* 中央の広場: 舗装、噴水、木 */}
      <Box size={[2.4, 0.05, 2.4]} position={[0, 0.06, 0]} color="#9aa1ab" roughness={1} />
      <Cylinder radius={0.55} height={0.18} position={[0, 0.16, 0]} color="#b8bec7" />
      <Cylinder radius={0.45} height={0.2} position={[0, 0.17, 0]} color="#4aa3d6" />
      <Cylinder radius={0.06} radiusTop={0.04} height={0.5} position={[0, 0.4, 0]} color="#d9dde3" />
      {[-0.85, 0.85].flatMap((x) =>
        [-0.85, 0.85].map((z) => <Tree key={`${x},${z}`} position={[x, 0.08, z]} scale={0.8} />),
      )}

      {/* 右手前の空き地 */}
      <Tree position={[9.5, 0.04, 9.4]} />
      <Tree position={[10.5, 0.04, 10.2]} scale={1.2} />
      <Tree position={[9.4, 0.04, 10.6]} scale={0.9} />
    </>
  )
}
