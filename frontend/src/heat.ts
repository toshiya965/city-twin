import { Color } from 'three'

// [基準ピークに対する割合, 色]。点と点の間の色は混ぜて作る(線形補間)
export const HEAT_STOPS: [number, string][] = [
  [0.0, '#2b6cb0'], // 青: 少ない
  [0.5, '#38b2ac'], // 青緑
  [0.9, '#ecc94b'], // 黄
  [1.3, '#e53e3e'], // 赤: 基準を大きく超過
]

// 2つの色を混ぜる(t=0 で a、t=1 で b)
export const mixColor = (a: string, b: string, t: number) =>
  `#${new Color(a).lerp(new Color(b), t).getHexString()}`

// 停電中の建物の色(明かりが消えた暗い赤茶色)
export const BLACKOUT_COLOR = '#2a1215'

export function heatColor(ratio: number): string {
  for (let i = 1; i < HEAT_STOPS.length; i++) {
    const [x0, c0] = HEAT_STOPS[i - 1]
    const [x1, c1] = HEAT_STOPS[i]
    if (ratio <= x1) {
      const t = Math.max(0, (ratio - x0) / (x1 - x0))
      return `#${new Color(c0).lerp(new Color(c1), t).getHexString()}`
    }
  }
  return HEAT_STOPS[HEAT_STOPS.length - 1][1]
}
