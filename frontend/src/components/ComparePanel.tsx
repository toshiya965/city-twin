import { formatNumber, runLabel, SERIES_COLORS } from '../format'
import type { Catalog, Run, RunDetail } from '../types'
import { BalanceChart } from './BalanceChart'

type Side = 'a' | 'b'

type Props = {
  catalog: Catalog
  runs: Run[]
  a: RunDetail
  b: RunDetail | null
  busy: boolean
  slot: number
  onPick: (side: Side, id: number) => void
  onSlot: (slot: number) => void
}

// 比較する指標。どれも小さいほど良い
const METRICS: { label: string; digits: number; value: (r: Run) => number }[] = [
  { label: '不足した電力量 (kWh)', digits: 0, value: (r) => r.shortage_kwh },
  { label: '不足した時間 (時間)', digits: 2, value: (r) => r.shortage_slots / 4 },
  { label: '停電した建物 (棟・時間)', digits: 2, value: (r) => r.blackout_building_slots / 4 },
  { label: '総需要 (kWh)', digits: 0, value: (r) => r.demand_kwh },
  { label: '最大需要 (kW)', digits: 0, value: (r) => r.peak_demand_kw },
  { label: '電気料金 (万円/日)', digits: 1, value: (r) => r.cost_yen / 10000 },
  { label: 'CO₂ (t/日)', digits: 2, value: (r) => r.co2_kg / 1000 },
  { label: '導入費用 (万円)', digits: 0, value: (r) => r.investment_man_yen },
]

function Delta({ diff, digits }: { diff: number; digits: number }) {
  if (Math.abs(diff) < 0.5 * 10 ** -digits) return <td>±0</td>
  const better = diff < 0
  return (
    <td className={better ? 'better' : 'worse'}>
      {better ? '▼' : '▲'}
      {formatNumber(Math.abs(diff), digits)}
    </td>
  )
}

// 2つの実行結果を選んで比べる
export function ComparePanel({ catalog, runs, a, b, busy, slot, onPick, onSlot }: Props) {
  const picker = (side: Side, current: RunDetail | null) => (
    <label className="picker">
      <i style={{ background: SERIES_COLORS[side] }} />
      {side.toUpperCase()}
      <select
        value={current?.id ?? ''}
        disabled={busy}
        onChange={(e) => onPick(side, Number(e.target.value))}
      >
        {!current && <option value="">保存した結果から選ぶ</option>}
        {runs.map((r) => (
          <option key={r.id} value={r.id}>
            {runLabel(r, catalog)}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <section>
      <h2>3. 結果を比べる</h2>
      {picker('a', a)}
      {picker('b', b)}

      {!b ? (
        <p>施策を選んで実行すると、ここに比較が表示されます。</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>指標</th>
                <th>A</th>
                <th>B</th>
                <th>B − A</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m) => (
                <tr key={m.label}>
                  <th>{m.label}</th>
                  <td>{formatNumber(m.value(a), m.digits)}</td>
                  <td>{formatNumber(m.value(b), m.digits)}</td>
                  <Delta diff={m.value(b) - m.value(a)} digits={m.digits} />
                </tr>
              ))}
            </tbody>
          </table>
          <small>
            ▼は減少(改善)。電気料金は供給できた分だけなので、不足が多いほど安く見えます。
          </small>
          <BalanceChart a={a} b={b} slot={slot} onSlot={onSlot} />
        </>
      )}
    </section>
  )
}
