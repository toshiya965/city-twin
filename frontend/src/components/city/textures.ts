import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// 画像ファイルは使わず、ブラウザの描画機能(Canvas)で模様をコードから作る

function makeTexture(size: [number, number], draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = size[0]
  canvas.height = size[1]
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// 窓1つぶんの部分(1階分 × 窓1列)。壁に何回も並べて貼る
const CELL = 64
const WINDOW = { x: 13, y: 12, w: 38, h: 34 }

let base: { wall: CanvasTexture; glow: CanvasTexture } | null = null

function baseTextures() {
  base ??= {
    // 壁。色を掛けて染めるので、地は白に近い色にする
    wall: makeTexture([CELL, CELL], (g) => {
      g.fillStyle = '#eceff3'
      g.fillRect(0, 0, CELL, CELL)
      g.fillStyle = '#c4cad3' // 床の境目
      g.fillRect(0, CELL - 5, CELL, 5)
      const { x, y, w, h } = WINDOW
      g.fillStyle = '#4f6a86'
      g.fillRect(x, y, w, h)
      g.fillStyle = '#7f9bb8' // ガラスの反射
      g.fillRect(x, y, w, h / 3)
      g.fillStyle = '#eceff3' // 窓枠
      g.fillRect(x + w / 2 - 1, y, 2, h)
    }),
    // 窓だけが光る模様(発光用)。黒い所は光らない
    glow: makeTexture([CELL, CELL], (g) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, CELL, CELL)
      g.fillStyle = '#fff'
      const { x, y, w, h } = WINDOW
      g.fillRect(x, y, w, h)
    }),
  }
  return base
}

// 壁に窓を cols 列 × rows 階 並べた模様を返す
export function useFacade(cols: number, rows: number) {
  const textures = useMemo(() => {
    const { wall, glow } = baseTextures()
    const map = wall.clone()
    const emissiveMap = glow.clone()
    for (const texture of [map, emissiveMap]) {
      texture.repeat.set(cols, rows)
      texture.needsUpdate = true
    }
    return { map, emissiveMap }
  }, [cols, rows])

  useEffect(
    () => () => {
      textures.map.dispose()
      textures.emissiveMap.dispose()
    },
    [textures],
  )
  return textures
}

let road: CanvasTexture | null = null

// 道路(中央に白い破線)。長さ2ごとに模様を繰り返す
export function roadTexture() {
  road ??= makeTexture([32, 64], (g) => {
    g.fillStyle = '#2b3036'
    g.fillRect(0, 0, 32, 64)
    g.fillStyle = '#d9dde3'
    g.fillRect(15, 8, 2, 28)
  })
  return road
}
