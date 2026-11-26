import type { Building } from './types'

const API_URL = 'http://127.0.0.1:8000'

export async function fetchBuildings(): Promise<Building[]> {
  const res = await fetch(`${API_URL}/buildings`)
  if (!res.ok) {
    throw new Error(`APIエラー: ${res.status}`)
  }
  return res.json()
}
