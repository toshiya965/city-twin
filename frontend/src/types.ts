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

// 1日分のデータ。配列の番号が slot(15分刻みの 0〜95)
export type DayData = {
  scenario_code: string
  temperatures: number[]
  demand_kw: number[]
  supply_kw: number[]
  power_kw: Record<number, number[]> // 建物id → 1日分の電力
  peak_kw: Record<number, number> // 建物id → 色分けの基準
}

export type ColorMode = 'power' | 'kind'
