import { formatNumber } from '../format'
import type { Catalog } from '../types'

type Props = {
  catalog: Catalog
  scenarioCode: string
  measureCodes: string[]
  busy: boolean
  onScenario: (code: string) => void
  onMeasures: (codes: string[]) => void
  onRun: () => void
}

// シナリオと施策を選んで実行する
export function ConditionPanel(props: Props) {
  const { catalog, scenarioCode, measureCodes, busy } = props
  const spent = catalog.measures
    .filter((m) => measureCodes.includes(m.code))
    .reduce((sum, m) => sum + m.cost_man_yen, 0)
  const remaining = catalog.budget_man_yen - spent

  function toggle(code: string) {
    props.onMeasures(
      measureCodes.includes(code)
        ? measureCodes.filter((c) => c !== code)
        : [...measureCodes, code],
    )
  }

  return (
    <section>
      <h2>1. 起きる出来事を選ぶ</h2>
      <select
        aria-label="シナリオ"
        value={scenarioCode}
        disabled={busy}
        onChange={(e) => props.onScenario(e.target.value)}
      >
        {catalog.scenarios.map((s) => (
          <option key={s.code} value={s.code}>
            {s.label}
          </option>
        ))}
      </select>

      <h2>2. 予算内で施策を選ぶ</h2>
      {catalog.measures.map((m) => (
        <label key={m.code} className="measure">
          <input
            type="checkbox"
            checked={measureCodes.includes(m.code)}
            disabled={busy}
            onChange={() => toggle(m.code)}
          />
          <span>
            {m.label} <em>{formatNumber(m.cost_man_yen)}万円</em>
            <small>{m.description}</small>
          </span>
        </label>
      ))}

      <meter min={0} max={catalog.budget_man_yen} value={Math.min(spent, catalog.budget_man_yen)} />
      <div className={remaining < 0 ? 'shortage' : ''}>
        予算 {formatNumber(catalog.budget_man_yen)}万円 /{' '}
        {remaining < 0
          ? `超過 ${formatNumber(-remaining)}万円`
          : `残り ${formatNumber(remaining)}万円`}
      </div>

      <button className="run" disabled={busy || remaining < 0} onClick={props.onRun}>
        {busy ? '計算中…' : 'シミュレーションを実行'}
      </button>
    </section>
  )
}
