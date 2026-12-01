import type { DayData } from '../types'

type Props = {
  day: DayData
  slot: number
  onChange: (slot: number) => void
}

// slot(0〜95)を "14:00" の形にする
function formatTime(slot: number): string {
  const hour = Math.floor(slot / 4)
  const minute = (slot % 4) * 15
  return `${hour}:${String(minute).padStart(2, '0')}`
}

const kw = (value: number) => `${Math.round(value).toLocaleString()} kW`

// 時刻スライダーと、その時刻の気温・需給を表示する
export function TimePanel({ day, slot, onChange }: Props) {
  const balance = day.supply_kw[slot] - day.demand_kw[slot]

  return (
    <div className="panel time-panel">
      <div className="stats">
        <strong>{formatTime(slot)}</strong>
        <span>気温 {day.temperatures[slot].toFixed(1)}℃</span>
        <span>需要 {kw(day.demand_kw[slot])}</span>
        <span>供給 {kw(day.supply_kw[slot])}</span>
        <span className={balance < 0 ? 'shortage' : ''}>
          {balance < 0 ? `不足 ${kw(-balance)}` : `余裕 ${kw(balance)}`}
        </span>
      </div>
      <input
        type="range"
        aria-label="時刻"
        min={0}
        max={day.temperatures.length - 1}
        value={slot}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}
