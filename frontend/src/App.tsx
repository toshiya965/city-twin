import { useEffect, useState } from 'react'
import { fetchBuildings, fetchCatalog, fetchRun, fetchRuns, postRun } from './api'
import { City } from './components/City'
import { ComparePanel } from './components/ComparePanel'
import { ConditionPanel } from './components/ConditionPanel'
import { ModePanel } from './components/ModePanel'
import { TimePanel } from './components/TimePanel'
import { runLabel } from './format'
import { BLACKOUT_COLOR, heatColor } from './heat'
import type { Building, Catalog, ColorMode, Run, RunDetail } from './types'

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
  const [slot, setSlot] = useState(56) // 14:00
  const [mode, setMode] = useState<ColorMode>('power')
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const selected = buildings.find((b) => b.id === selectedId)
  const shown = view === 'b' && runB ? runB : runA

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

  function colorOf(b: Building): string {
    if (shown && !shown.served[b.id][slot]) return BLACKOUT_COLOR
    if (mode === 'kind' || !shown || NO_HEAT.includes(b.kind_code)) return b.kind.color
    return heatColor(shown.power_kw[b.id][slot] / shown.peak_kw[b.id])
  }

  function describe(b: Building): string {
    const name = `${b.name} (${b.kind.label})`
    if (!shown) return name
    const label = b.kind_code === 'solar' || b.kind_code === 'substation' ? '供給' : '消費'
    const power = `${name} ${label} ${Math.round(shown.power_kw[b.id][slot])} kW`
    return shown.served[b.id][slot] ? power : `${power} ⚠ 停電中`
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
                onSlot={setSlot}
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
        {shown && <TimePanel day={shown} slot={slot} onChange={setSlot} />}

        <City
          hour={slot / 4}
          buildings={buildings}
          colorOf={colorOf}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </main>
    </div>
  )
}

export default App
