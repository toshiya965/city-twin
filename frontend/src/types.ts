export type BuildingKind =
  | 'house'
  | 'office'
  | 'shop'
  | 'hospital'
  | 'park'
  | 'power'
  | 'school'

export type Building = {
  id: number
  name: string
  kind: BuildingKind
  x: number
  z: number
  height: number
}

export type KindStyle = {
  label: string
  color: string
}
