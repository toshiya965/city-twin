import { useEffect, useState } from 'react'
import { fetchBuildings, fetchDay } from './api'
import { City } from './components/City'
import { ModePanel } from './components/ModePanel'
import { TimePanel } from './components/TimePanel'
import { heatColor } from './heat'
import type { Building, ColorMode, DayData } from './types'

// 電力の色を使わない種類(供給設備と公園は、種類の色のまま)
const NO_HEAT = ['solar', 'substation', 'park']

// データの取得と状態の管理を担当し、表示は components に任せる
function App() {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [day, setDay] = useState<DayData | null>(null)
  const [slot, setSlot] = useState(56) // 14:00
  const [mode, setMode] = useState<ColorMode>('power')
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selected = buildings.find((b) => b.id === selectedId)

  useEffect(() => {
    fetchBuildings()
      .then(setBuildings)
      .catch((e) => setError(e.message))
    fetchDay('normal')
      .then(setDay)
      .catch((e) => setError(e.message))
  }, [])

  function colorOf(b: Building): string {
    if (mode === 'kind' || !day || NO_HEAT.includes(b.kind_code)) return b.kind.color
    return heatColor(day.power_kw[b.id][slot] / day.peak_kw[b.id])
  }

  function describe(b: Building): string {
    const name = `${b.name} (${b.kind.label})`
    if (!day) return name
    const label = b.kind_code === 'solar' || b.kind_code === 'substation' ? '供給' : '消費'
    return `${name} ${label} ${Math.round(day.power_kw[b.id][slot])} kW`
  }

  return (
    <div className="app">
      <div className="panel info-panel">
        {error
          ? `読み込みに失敗しました: ${error}`
          : selected
            ? describe(selected)
            : '建物をクリックしてください'}
      </div>

      <ModePanel mode={mode} onChange={setMode} buildings={buildings} />
      {day && <TimePanel day={day} slot={slot} onChange={setSlot} />}

      <City
        hour={slot / 4}
        buildings={buildings}
        colorOf={colorOf}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </div>
  )
}

export default App
