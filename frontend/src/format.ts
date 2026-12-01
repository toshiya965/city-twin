import type { Catalog, Run } from './types'

// 比較グラフのAとBの色。暗い背景で、色覚の違いがあっても区別できることを確認した2色
export const SERIES_COLORS = { a: '#3987e5', b: '#d95926' }

// slot(0〜95)を "14:00" の形にする
export function formatTime(slot: number): string {
  const hour = Math.floor(slot / 4)
  const minute = (slot % 4) * 15
  return `${hour}:${String(minute).padStart(2, '0')}`
}

export const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString('ja-JP', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

// 例: "猛暑日 / 屋上緑化・公園の増設、ピークカット"
export function runLabel(run: Run, catalog: Catalog): string {
  const scenario = catalog.scenarios.find((s) => s.code === run.scenario_code)?.label
  const measures = run.measure_codes
    .map((code) => catalog.measures.find((m) => m.code === code)?.label ?? code)
    .join('、')
  return `${scenario ?? run.scenario_code} / ${measures || '施策なし'}`
}
