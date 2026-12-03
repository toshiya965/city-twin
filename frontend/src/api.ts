import type { Building, Catalog, Run, RunDetail } from './types'

// 開発中は、別に動いているAPIサーバーに接続する。公開版は画面と同じURLなので、空文字にする
const API_URL: string =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')

// WebSocketのURL。https のページからは、暗号化した wss で接続する
export const WS_URL = (API_URL || window.location.origin).replace(/^http/, 'ws')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  if (!res.ok) {
    // 予算超過などは、APIが detail に理由を文章で返す
    const body = await res.json().catch(() => null)
    const detail = typeof body?.detail === 'string' ? body.detail : null
    throw new Error(detail ?? `APIエラー: ${res.status}`)
  }
  return res.json()
}

export const fetchBuildings = () => request<Building[]>('/buildings')
export const fetchCatalog = () => request<Catalog>('/catalog')
export const fetchRuns = () => request<Run[]>('/runs')
export const fetchRun = (id: number) => request<RunDetail>(`/runs/${id}`)

// 同じ条件の結果が保存済みなら、それが返る
export const postRun = (scenarioCode: string, measureCodes: string[]) =>
  request<RunDetail>('/runs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario_code: scenarioCode, measure_codes: measureCodes }),
  })
