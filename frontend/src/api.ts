import type { Building, DayData } from './types'

const API_URL = 'http://127.0.0.1:8000'

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`)
  if (!res.ok) {
    throw new Error(`APIエラー: ${res.status}`)
  }
  return res.json()
}

export function fetchBuildings(): Promise<Building[]> {
  return getJson('/buildings')
}

export function fetchDay(scenarioCode: string): Promise<DayData> {
  return getJson(`/scenarios/${scenarioCode}/day`)
}
