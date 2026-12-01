import { useState } from 'react'
import { formatNumber, formatTime, SERIES_COLORS } from '../format'
import type { RunDetail } from '../types'

const W = 320
const H = 180
const LEFT = 44
const RIGHT = 8
const TOP = 8
const BOTTOM = 20
const STEP = 500 // 縦軸の目盛りの間隔(kW)

type Props = {
  a: RunDetail
  b: RunDetail
  slot: number
  onSlot: (slot: number) => void
}

const balanceOf = (run: RunDetail) => run.supply_kw.map((s, i) => s - run.demand_kw[i])

// 1日の需給バランス(供給 − 需要)。0より下が電力不足
export function BalanceChart({ a, b, slot, onSlot }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const seriesA = balanceOf(a)
  const seriesB = balanceOf(b)
  const all = [...seriesA, ...seriesB, 0]
  const min = Math.floor(Math.min(...all) / STEP) * STEP
  const max = Math.ceil(Math.max(...all) / STEP) * STEP
  const last = seriesA.length - 1

  const x = (i: number) => LEFT + (i / last) * (W - LEFT - RIGHT)
  const y = (v: number) => TOP + ((max - v) / (max - min || 1)) * (H - TOP - BOTTOM)
  const line = (values: number[]) => values.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  const ticks = Array.from({ length: (max - min) / STEP + 1 }, (_, i) => min + i * STEP)

  function slotAt(e: React.PointerEvent<SVGSVGElement>): number {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    const i = Math.round(((px - LEFT) / (W - LEFT - RIGHT)) * last)
    return Math.min(last, Math.max(0, i))
  }

  const shown = hover ?? slot
  const describe = (v: number) =>
    v < 0 ? `不足 ${formatNumber(-v)} kW` : `余裕 ${formatNumber(v)} kW`

  return (
    <figure className="chart">
      <figcaption>需給バランス(供給 − 需要, kW)</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="AとBの1日の需給バランスの折れ線グラフ"
        onPointerMove={(e) => setHover(slotAt(e))}
        onPointerLeave={() => setHover(null)}
        onClick={() => hover !== null && onSlot(hover)}
      >
        {min < 0 && (
          <>
            <rect
              x={LEFT}
              y={y(0)}
              width={W - LEFT - RIGHT}
              height={y(min) - y(0)}
              className="shortage-area"
            />
            <text x={W - RIGHT - 4} y={y(min) - 4} textAnchor="end">
              不足
            </text>
          </>
        )}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} className={t === 0 ? 'zero' : 'grid'} />
            <text x={LEFT - 4} y={y(t) + 3} textAnchor="end">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        {[0, 6, 12, 18].map((hour) => (
          <text key={hour} x={x(hour * 4)} y={H - 6} textAnchor="middle">
            {hour}時
          </text>
        ))}
        <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={H - BOTTOM} className="cursor" />
        <polyline points={line(seriesA)} stroke={SERIES_COLORS.a} className="series" />
        <polyline points={line(seriesB)} stroke={SERIES_COLORS.b} className="series" />
        <circle cx={x(shown)} cy={y(seriesA[shown])} r={4} fill={SERIES_COLORS.a} className="dot" />
        <circle cx={x(shown)} cy={y(seriesB[shown])} r={4} fill={SERIES_COLORS.b} className="dot" />
      </svg>
      <div className="readout">
        <strong>{formatTime(shown)}</strong>
        <span>
          <i style={{ background: SERIES_COLORS.a }} />A {describe(seriesA[shown])}
        </span>
        <span>
          <i style={{ background: SERIES_COLORS.b }} />B {describe(seriesB[shown])}
        </span>
      </div>
      <small>グラフをクリックすると、その時刻の街を表示します</small>
    </figure>
  )
}
