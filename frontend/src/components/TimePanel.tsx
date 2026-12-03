import { formatNumber, formatTime } from '../format'
import type { RunDetail } from '../types'

type Props = {
  day: RunDetail
  slot: number
  onChange: (slot: number) => void
}

const kw = (value: number) => `${formatNumber(value)} kW`

// 時刻スライダーと、その時刻の気温・需給を表示する
export function TimePanel({ day, slot, onChange }: Props) {
  const balance = day.supply_kw[slot] - day.demand_kw[slot]
  const blackouts = Object.values(day.served).filter((hours) => !hours[slot]).length

  return (
    <div className="panel time-panel">
      <div className="stats">
        <strong>{formatTime(slot)}</strong>
        <span>気温 {day.temperatures[slot].toFixed(1)}℃</span>
        <span>需要 {kw(day.demand_kw[slot])}</span>
        <span>供給 {kw(day.supply_kw[slot])}</span>
        <span className={balance < 0 ? 'shortage' : ''}>
          {balance < 0 ? `⚠ 不足 ${kw(-balance)}` : `余裕 ${kw(balance)}`}
        </span>
        {blackouts > 0 && <span className="shortage">停電 {blackouts}棟</span>}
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
