const COUNT = 14
// 初期の視点(+x, +z 側)から見て、奥(-x, -z 側)の向き
const FAR_ANGLE = Math.PI * 1.25
// 雲が現れる向き(奥からの角度、度)。雲量が増えるほど、左右や手前へ広がる
const SPREAD = [0, 35, -35, 70, -70, 105, -105, 20, -20, 55, -55, 140, -140, 175]
// 1つの雲を作る、丸い塊の [x, y, z, 大きさ]
const PUFFS = [
  [0, 0, 0, 1],
  [0.9, -0.1, 0.2, 0.75],
  [-0.9, -0.15, -0.1, 0.8],
  [0.3, 0.2, -0.5, 0.7],
]

// 雲量(0〜1)に応じた数と大きさの雲を、街の外側の空に浮かべる。
// 街の上に出ると建物が隠れるため、街の外周より外に置き、時刻でゆっくり揺らす
export function Clouds({ cover, hour }: { cover: number; hour: number }) {
  const visible = Math.ceil(cover * COUNT - 1e-6)

  return (
    <>
      {SPREAD.slice(0, visible).map((spread, i) => {
        const angle = FAR_ANGLE + ((spread + 10 * Math.sin(hour * 0.25 + i)) * Math.PI) / 180
        const radius = 25 + (i % 3) * 3
        const size = 2.6 + (i % 4) * 0.5 + cover * 1.4
        return (
          <group
            key={i}
            position={[Math.cos(angle) * radius, 11 + (i % 4) * 1.8, Math.sin(angle) * radius]}
            scale={size}
          >
            {PUFFS.map(([x, y, z, r], k) => (
              <mesh key={k} position={[x, y, z]} scale={r}>
                <icosahedronGeometry args={[1, 1]} />
                <meshStandardMaterial color="#f4f6f8" roughness={1} flatShading />
              </mesh>
            ))}
          </group>
        )
      })}
    </>
  )
}
