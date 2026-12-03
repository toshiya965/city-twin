import { formatNumber, formatTime } from '../format'
import type { Frame } from '../types'

type Props = {
  frame: Frame
  lastSlot: number
  connected: boolean
  playing: boolean
  speed: number
  onChange: (slot: number) => void
  onPlay: () => void
  onPause: () => void
  onSpeed: (speed: number) => void
}

const kw = (value: number) => `${formatNumber(value)} kW`

// 雲量(0〜1)を、言葉にする
function weatherLabel(cover: number): string {
  if (cover < 0.1) return '快晴'
  if (cover < 0.35) return '晴れ'
  if (cover < 0.6) return 'くもり時々晴れ'
  return 'くもり'
}

// 時刻スライダー、再生の操作、その時刻の気温・需給を表示する
export function TimePanel(props: Props) {
  const { frame, connected, playing } = props
  const balance = frame.supply_kw - frame.demand_kw
  const blackouts = Object.values(frame.served).filter((ok) => !ok).length

  return (
    <div className="panel time-panel">
      <div className="stats">
        <strong>{formatTime(frame.slot)}</strong>
        <span>気温 {frame.temperature.toFixed(1)}℃</span>
        <span>
          {weatherLabel(frame.cloud_cover)}(雲量 {Math.round(frame.cloud_cover * 100)}%)
        </span>
        <span>需要 {kw(frame.demand_kw)}</span>
        <span>供給 {kw(frame.supply_kw)}</span>
        <span className={balance < 0 ? 'shortage' : ''}>
          {balance < 0 ? `⚠ 不足 ${kw(-balance)}` : `余裕 ${kw(balance)}`}
        </span>
        {blackouts > 0 && <span className="shortage">停電 {blackouts}棟</span>}
      </div>

      <div className="controls">
        <button
          className="play"
          disabled={!connected}
          onClick={playing ? props.onPause : props.onPlay}
        >
          {playing ? '⏸ 一時停止' : '▶ 再生'}
        </button>
        {[1, 2, 4].map((value) => (
          <button
            key={value}
            aria-pressed={props.speed === value}
            onClick={() => props.onSpeed(value)}
          >
            {value}×
          </button>
        ))}
        <input
          type="range"
          aria-label="時刻"
          min={0}
          max={props.lastSlot}
          value={frame.slot}
          onChange={(e) => props.onChange(Number(e.target.value))}
        />
      </div>
      <small className={connected ? 'live-on' : 'live-off'}>
        {connected
          ? '● サーバーから1時刻ずつ配信中(保存した結果を、配信を模して再生しています)'
          : '○ 配信に未接続です。つなぎ直しています…'}
      </small>
    </div>
  )
}
