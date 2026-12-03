import { Color, MathUtils } from 'three'

const NIGHT = '#0b1026'
const DUSK = '#c9785a'
const DAY = '#8fbfe8'
const OVERCAST = '#9aa3ad' // 曇り空の色

export type Sky = {
  background: string
  sunPosition: [number, number, number]
  sunColor: string
  sunIntensity: number
  ambientIntensity: number
  night: number // 0(昼)〜1(夜)。窓明かりの強さに使う
}

const mix = (from: string, to: string, t: number) =>
  `#${new Color(from).lerp(new Color(to), t).getHexString()}`

// 時刻(0〜24)から、空の色と光の状態を決める。日の出6時・日の入り18時は太陽光発電と同じ
export function skyAt(hour: number, cloudCover = 0): Sky {
  const angle = (Math.PI * (hour - 6)) / 12
  const elevation = Math.sin(angle) // 太陽の高さ: -1(真夜中) 〜 1(正午)
  const daylight = MathUtils.smoothstep(elevation, -0.25, 0.45) // 0(夜) 〜 1(昼)
  const isNight = elevation < 0

  return {
    background: mix(
      daylight < 0.5 ? mix(NIGHT, DUSK, daylight * 2) : mix(DUSK, DAY, (daylight - 0.5) * 2),
      OVERCAST,
      cloudCover * 0.6 * daylight,
    ),
    // 夜は同じ光源を月明かりとして使うため、地面より下にならないようにする
    sunPosition: [Math.cos(angle) * 20, Math.max(Math.abs(elevation) * 20, 4), 8],
    sunColor: isNight ? '#9db4ff' : mix('#ffb070', '#ffffff', daylight),
    // 夜でも電力の色が読み取れる明るさは残す
    sunIntensity: (0.35 + 1.15 * daylight) * (1 - 0.55 * cloudCover),
    ambientIntensity: 0.4 + 0.3 * daylight + 0.15 * cloudCover * daylight,
    night: 1 - daylight,
  }
}
