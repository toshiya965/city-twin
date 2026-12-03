import { useEffect, useState } from 'react'
import { fetchBuildings, fetchCatalog, fetchRun, fetchRuns, postRun } from './api'
import { BuildingChart } from './components/BuildingChart'
import { City } from './components/City'
import { ComparePanel } from './components/ComparePanel'
import { ConditionPanel } from './components/ConditionPanel'
import { ModePanel } from './components/ModePanel'
import { TimePanel } from './components/TimePanel'
import { frameAt } from './frame'
import { runLabel } from './format'
import { BLACKOUT_COLOR, heatColor } from './heat'
import type { Building, BuildingLook, Catalog, ColorMode, Run, RunDetail } from './types'
import { useLiveStream } from './useLiveStream'

const INITIAL_SLOT = 56 // 14:00

const WARM_LIGHT = '#ffd89a' // 窓明かりの色
const WALL_COLOR = '#d8dce2' // 電力モードの壁の色(すべての建物で共通)

// 電力の色を使わない種類(供給設備と公園は、種類の色のまま)
const NO_HEAT = ['solar', 'substation', 'park']

// 開いた直後に問題が見えるよう、猛暑日から始める
const FIRST_SCENARIO = 'heatwave'

// データの取得と状態の管理を担当し、表示は components に任せる
function App() {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [runs, setRuns] = useState<Run[]>([])
  const [runA, setRunA] = useState<RunDetail | null>(null)
  const [runB, setRunB] = useState<RunDetail | null>(null)
  const [view, setView] = useState<'a' | 'b'>('a') // 3Dに表示する結果
  const [scenarioCode, setScenarioCode] = useState(FIRST_SCENARIO)
  const [measureCodes, setMeasureCodes] = useState<string[]>([])
  const [busy, setBusy] = useState(true)
  const [slot, setSlot] = useState(INITIAL_SLOT)
  const [mode, setMode] = useState<ColorMode>('power')
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const selected = buildings.find((b) => b.id === selectedId)
  const shown = view === 'b' && runB ? runB : runA
  const lastSlot = shown ? shown.temperatures.length - 1 : 95

  // サーバーから届く1コマで、時刻を進める
  const live = useLiveStream(shown?.id ?? null, lastSlot, INITIAL_SLOT, (f) => setSlot(f.slot))

  // 表示する1コマ。配信で届いたものがあればそれを使い、なければ1日分から切り出す
  const frame = shown ? (live.frame?.slot === slot ? live.frame : frameAt(shown, slot)) : null

  // 通信中は操作を止め、失敗したら理由を表示する
  async function load(task: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await task()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  // 画面を開いたときの読み込み。busy は最初から true
  useEffect(() => {
    Promise.all([fetchBuildings(), fetchCatalog(), postRun(FIRST_SCENARIO, [])])
      .then(async ([buildingList, catalogData, baseline]) => {
        setBuildings(buildingList)
        setCatalog(catalogData)
        setRunA(baseline)
        setRuns(await fetchRuns())
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }, [])

  // 時刻を手で動かしたら、再生を止めて、サーバーにもその時刻を伝える
  function changeSlot(next: number) {
    if (live.playing) live.pause()
    setSlot(next)
    live.seek(next)
  }

  // シナリオを変えたら、その「施策なし」を表示する
  function changeScenario(code: string) {
    load(async () => {
      const baseline = await postRun(code, [])
      setScenarioCode(code)
      setRunA(baseline)
      setRunB(null)
      setView('a')
      setRuns(await fetchRuns())
    })
  }

  // 実行すると、A=施策なし、B=選んだ施策 の比較になる
  function execute() {
    load(async () => {
      const baseline = await postRun(scenarioCode, [])
      const result = await postRun(scenarioCode, measureCodes)
      setRunA(baseline)
      setRunB(result)
      setView('b')
      setRuns(await fetchRuns())
    })
  }

  function pick(side: 'a' | 'b', id: number) {
    load(async () => {
      const run = await fetchRun(id)
      if (side === 'a') setRunA(run)
      else setRunB(run)
      setView(side)
    })
  }

  // 建物の見た目。壁は種類と停電、窓は電力を表す
  function lookOf(b: Building, night: number): BuildingLook {
    const kind = b.kind.color
    const off = { wall: kind, window: WARM_LIGHT, glow: 0 }
    if (!frame || !shown) return off
    if (!frame.served[b.id]) return { ...off, wall: BLACKOUT_COLOR } // 停電は、建物全体を暗くする
    if (NO_HEAT.includes(b.kind_code)) return off // 窓のない建物は、種類の色のまま

    const ratio = frame.power_kw[b.id] / shown.peak_kw[b.id]
    if (mode === 'kind') {
      // 種類モード: 壁は種類の色。窓は夜だけ、電力に応じた明るさで暖色に光る
      return { wall: kind, window: WARM_LIGHT, glow: night * Math.min(1, Math.max(0.2, ratio)) * 1.6 }
    }
    // 電力モード: 壁は共通の淡い灰色。窓だけが、昼も夜も、電力が多いほど赤く強く光る
    const level = Math.min(1, Math.max(0, ratio / 1.3)) // 0(少ない)〜1(基準を大きく超える)
    return { wall: WALL_COLOR, window: heatColor(ratio), glow: (0.3 + 0.7 * level) * (0.9 + 0.5 * night) }
  }

  function describe(b: Building): string {
    const name = `${b.name} (${b.kind.label})`
    if (!frame) return name
    const label = b.kind_code === 'solar' || b.kind_code === 'substation' ? '供給' : '消費'
    const power = `${name} ${label} ${Math.round(frame.power_kw[b.id])} kW`
    return frame.served[b.id] ? power : `${power} ⚠ 停電中`
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>City Twin</h1>
        <p>都市の電力不足を、予算内の施策で解決しよう。</p>
        {error && (
          <p className="shortage" role="alert">
            エラー: {error}
          </p>
        )}
        {catalog && (
          <>
            <ConditionPanel
              catalog={catalog}
              scenarioCode={scenarioCode}
              measureCodes={measureCodes}
              busy={busy}
              onScenario={changeScenario}
              onMeasures={setMeasureCodes}
              onRun={execute}
            />
            {runA && (
              <ComparePanel
                catalog={catalog}
                runs={runs}
                a={runA}
                b={runB}
                busy={busy}
                slot={slot}
                onPick={pick}
                onSlot={changeSlot}
              />
            )}
          </>
        )}
      </aside>

      <main className="stage">
        <div className="panel info-panel">
          {catalog && shown && (
            <>
              <div className="view-switch">
                {runB &&
                  (['a', 'b'] as const).map((side) => (
                    <button key={side} aria-pressed={view === side} onClick={() => setView(side)}>
                      {side.toUpperCase()}を表示
                    </button>
                  ))}
              </div>
              <strong>{runLabel(shown, catalog)}</strong>
            </>
          )}
          <div>
            {selected
              ? describe(selected)
              : busy
                ? '読み込み中…'
                : '建物をクリックすると詳細が出ます'}
          </div>
        </div>

        <ModePanel mode={mode} onChange={setMode} buildings={buildings} />

        {selected && runA && shown && (
          <div className="panel detail-panel">
            <BuildingChart
              building={selected}
              a={runA}
              b={runB}
              shown={shown}
              slot={slot}
              onSlot={changeSlot}
            />
          </div>
        )}

        {frame && (
          <TimePanel
            frame={frame}
            lastSlot={lastSlot}
            connected={live.connected}
            playing={live.playing}
            speed={live.speed}
            onChange={changeSlot}
            onPlay={live.play}
            onPause={live.pause}
            onSpeed={live.setSpeed}
          />
        )}

        <City
          hour={slot / 4}
          cloudCover={frame?.cloud_cover ?? 0}
          buildings={buildings}
          lookOf={lookOf}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </main>
    </div>
  )
}

export default App
