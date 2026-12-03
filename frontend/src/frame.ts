import type { Frame, RunDetail } from './types'

// 1日分のデータから、指定した時刻の1コマを切り出す(配信が届いていないときに使う)
export function frameAt(day: RunDetail, slot: number): Frame {
  const pick = <T>(values: Record<number, T[]>) =>
    Object.fromEntries(Object.entries(values).map(([id, list]) => [id, list[slot]])) as Record<
      number,
      T
    >

  return {
    slot,
    temperature: day.temperatures[slot],
    cloud_cover: day.cloud_cover[slot],
    demand_kw: day.demand_kw[slot],
    supply_kw: day.supply_kw[slot],
    power_kw: pick(day.power_kw),
    served: pick(day.served),
  }
}
