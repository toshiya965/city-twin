import type { BuildingKind, KindStyle } from '../types'

export const kindStyles: Record<BuildingKind, KindStyle> = {
  house: { label: '住宅', color: '#f2a65a' },
  office: { label: 'オフィス', color: '#5aa9e6' },
  shop: { label: '商業施設', color: '#e6c84f' },
  hospital: { label: '病院', color: '#e8e8e8' },
  park: { label: '公園', color: '#5fbf6a' },
  power: { label: '発電設備', color: '#b06ad6' },
  school: { label: '学校', color: '#e0605a' },
}
