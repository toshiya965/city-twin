export type BuildingKind ={
  code: string
  label: string
  color: string
  }
export type Building = {
  id: number
  name: string
  kind_code: string
  x: number
  z: number
  height: number
  kind: BuildingKind
}

export type KindStyle = {
  label: string
  color: string
}
