export type BuildingKind = {
  code: string
  label: string
  color: string
}

export type Building = {
  id: number
  name: string
  kind_code: string
  x: number
  z: number
  height: number
  kind: BuildingKind
}

export type Scenario = { code: string; label: string }

export type Measure = {
  code: string
  label: string
  description: string
  cost_man_yen: number
}

// 画面で選べる条件の一覧
export type Catalog = {
  scenarios: Scenario[]
  measures: Measure[]
  budget_man_yen: number
}

// 実行結果のまとめ
export type Run = {
  id: number
  scenario_code: string
  measure_codes: string[]
  investment_man_yen: number
  created_at: string
  demand_kwh: number
  peak_demand_kw: number
  shortage_kwh: number
  shortage_slots: number
  blackout_building_slots: number
  cost_yen: number
  co2_kg: number
}

// 実行結果の詳細。配列の番号が slot(15分刻みの 0〜95)
export type RunDetail = Run & {
  temperatures: number[]
  cloud_cover: number[] // 雲量(0=快晴 〜 1=空一面の雲)
  demand_kw: number[]
  supply_kw: number[]
  power_kw: Record<number, number[]> // 建物id → 1日分の電力
  served: Record<number, boolean[]> // 建物id → 1日分の、電力が届いたか(false は停電)
  peak_kw: Record<number, number> // 建物id → 色分けの基準
}

// ある1時刻の、街全体の状態。1日分(RunDetail)から切り出すか、配信で届く
export type Frame = {
  slot: number
  temperature: number
  cloud_cover: number
  demand_kw: number
  supply_kw: number
  power_kw: Record<number, number>
  served: Record<number, boolean>
}

// 建物の見た目。壁は種類や停電を、窓は電力を表す
export type BuildingLook = {
  wall: string // 壁と屋根の色
  window: string // 窓の光の色
  glow: number // 窓の光の強さ(0 で消灯)
}

export type ColorMode = 'power' | 'kind'
