import { BLACKOUT_COLOR, HEAT_STOPS } from '../heat'
import type { Building, ColorMode } from '../types'

type Props = {
  mode: ColorMode
  onChange: (mode: ColorMode) => void
  buildings: Building[]
}

// 表示モードの切り替えと、色の凡例
export function ModePanel({ mode, onChange, buildings }: Props) {
  // 建物一覧から、種類を重複なく取り出す
  const kinds = [...new Map(buildings.map((b) => [b.kind.code, b.kind])).values()]
  const gradient = HEAT_STOPS.map(([ratio, color]) => `${color} ${(ratio / 1.3) * 100}%`)

  return (
    <div className="panel mode-panel">
      <div className="buttons">
        <button aria-pressed={mode === 'power'} onClick={() => onChange('power')}>
          電力
        </button>
        <button aria-pressed={mode === 'kind'} onClick={() => onChange('kind')}>
          種類
        </button>
      </div>

      <div className="legend-blackout">
        <span className="swatch" style={{ background: BLACKOUT_COLOR }} />
        停電中
      </div>

      {mode === 'power' ? (
        <>
          <div className="bar" style={{ background: `linear-gradient(to right, ${gradient})` }} />
          <div className="bar-labels">
            <span>少ない</span>
            <span>基準超え</span>
          </div>
          <small>窓の色と明るさが電力。停電中は建物全体が暗くなる</small>
        </>
      ) : (
        <ul>
          {kinds.map((k) => (
            <li key={k.code}>
              <span className="swatch" style={{ background: k.color }} />
              {k.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
