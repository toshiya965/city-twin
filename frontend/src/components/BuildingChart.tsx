import { useState } from 'react'
import { formatNumber, formatTime, SERIES_COLORS } from '../format'
import type { Building, RunDetail } from '../types'

const W = 300
const H = 150
const LEFT = 40
const RIGHT = 8
const TOP = 8
const BOTTOM = 20

type Props = {
  building: Building
  a: RunDetail
  b: RunDetail | null
  shown: RunDetail // 3Dに表示している方。停電の時間帯は、これに合わせる
  slot: number
  onSlot: (slot: number) => void
}

// 縦軸の上限を、切りのよい値にする(例: 183 → 200)
function niceCeil(value: number): number {
  const unit = 10 ** Math.floor(Math.log10(value || 1))
  return ([1, 2, 5, 10].map((n) => n * unit).find((c) => c >= value) ?? value) || 1
}

// 停電した時間帯を、連続した区間にまとめる(例: [{from: 52, to: 60}])
function outageRanges(served: boolean[]): { from: number; to: number }[] {
  const ranges: { from: number; to: number }[] = []
  served.forEach((ok, i) => {
    if (ok) return
    const last = ranges[ranges.length - 1]
    if (last && last.to === i - 1) last.to = i
    else ranges.push({ from: i, to: i })
  })
  return ranges
}

// 選んだ建物の1日の電力の推移
export function BuildingChart({ building, a, b, shown, slot, onSlot }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const seriesA = a.power_kw[building.id]
  const seriesB = b?.power_kw[building.id]
  const peak = shown.peak_kw[building.id]
  const top = niceCeil(Math.max(peak, ...seriesA, ...(seriesB ?? [])))
  const last = seriesA.length - 1
  const outages = outageRanges(shown.served[building.id])

  const x = (i: number) => LEFT + (i / last) * (W - LEFT - RIGHT)
  const y = (v: number) => TOP + (1 - v / top) * (H - TOP - BOTTOM)
  const line = (values: number[]) => values.map((v, i) => `${x(i)},${y(v)}`).join(' ')

  function slotAt(e: React.PointerEvent<SVGSVGElement>): number {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    return Math.min(last, Math.max(0, Math.round(((px - LEFT) / (W - LEFT - RIGHT)) * last)))
  }

  const at = hover ?? slot
  const value = (series: number[]) => `${formatNumber(series[at], 1)} kW`
  const isSupply = building.kind_code === 'solar' || building.kind_code === 'substation'

  return (
    <figure className="chart building-chart">
      <figcaption>
        {building.name}({building.kind.label})の1日の{isSupply ? '供給' : '消費'}電力
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${building.name}の1日の電力の推移`}
        onPointerMove={(e) => setHover(slotAt(e))}
        onPointerLeave={() => setHover(null)}
        onClick={() => hover !== null && onSlot(hover)}
      >
        {outages.map((r) => (
          <rect
            key={r.from}
            x={x(r.from - 0.5)}
            width={x(r.to + 0.5) - x(r.from - 0.5)}
            y={TOP}
            height={H - TOP - BOTTOM}
            className="shortage-area"
          />
        ))}
        {[0, top / 2, top].map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} className={t === 0 ? 'zero' : 'grid'} />
            <text x={LEFT - 4} y={y(t) + 3} textAnchor="end">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        <line x1={LEFT} x2={W - RIGHT} y1={y(peak)} y2={y(peak)} className="peak" />
        <text x={W - RIGHT - 2} y={y(peak) - 3} textAnchor="end">
          基準 {formatNumber(peak)}
        </text>
        {[0, 6, 12, 18].map((hour) => (
          <text key={hour} x={x(hour * 4)} y={H - 6} textAnchor="middle">
            {hour}時
          </text>
        ))}
        <line x1={x(at)} x2={x(at)} y1={TOP} y2={H - BOTTOM} className="cursor" />
        <polyline points={line(seriesA)} stroke={SERIES_COLORS.a} className="series" />
        {seriesB && <polyline points={line(seriesB)} stroke={SERIES_COLORS.b} className="series" />}
        <circle cx={x(at)} cy={y(seriesA[at])} r={4} fill={SERIES_COLORS.a} className="dot" />
        {seriesB && (
          <circle cx={x(at)} cy={y(seriesB[at])} r={4} fill={SERIES_COLORS.b} className="dot" />
        )}
      </svg>
      <div className="readout">
        <strong>{formatTime(at)}</strong>
        {seriesB ? (
          <>
            <span>
              <i style={{ background: SERIES_COLORS.a }} />A {value(seriesA)}
            </span>
            <span>
              <i style={{ background: SERIES_COLORS.b }} />B {value(seriesB)}
            </span>
          </>
        ) : (
          <span>{value(seriesA)}</span>
        )}
        {!shown.served[building.id][at] && <span className="shortage">停電中</span>}
      </div>
      {outages.length > 0 && <small>赤い帯は、表示中の結果で停電した時間帯</small>}
    </figure>
  )
}
