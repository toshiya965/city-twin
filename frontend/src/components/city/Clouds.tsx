const COUNT = 12
// 雲が増えていく順番。偏らず、空のあちこちに増えるようにする
const ORDER = [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11]
// 1つの雲を作る、丸い塊の [x, y, z, 大きさ]
const PUFFS = [
  [0, 0, 0, 1],
  [0.9, -0.1, 0.2, 0.75],
  [-0.9, -0.15, -0.1, 0.8],
  [0.3, 0.2, -0.5, 0.7],
]

// 雲量(0〜1)に応じた数と大きさの雲を、街の周りに浮かべる。
// 雲は街の外側を、時刻に合わせてゆっくり回る(街の上に出ると、建物が隠れるため)
export function Clouds({ cover, hour }: { cover: number; hour: number }) {
  const visible = Math.ceil(cover * COUNT - 1e-6)

  return (
    <>
      {ORDER.slice(0, visible).map((i) => {
        const angle = (i / COUNT) * Math.PI * 2 + hour * 0.13
        const radius = 24 + (i % 3) * 3
        const size = 1.5 + (i % 5) * 0.3 + cover * 0.9
        return (
          <group
            key={i}
            position={[Math.cos(angle) * radius, 10 + (i % 4) * 1.5, Math.sin(angle) * radius]}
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
