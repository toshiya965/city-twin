import type { Building } from '../types'

// 5x5 の格子(間隔5)に配置した街区。中央(0,0)は広場として空けている。
// x: 左右, z: 手前奥。建物の幅は2なので、建物の間の幅3が道路になる。
export const buildings: Building[] = [
  // 奥の列 z = -10
  { id: 1, name: '発電所A', kind: 'power', x: -10, z: -10, height: 2 },
  { id: 2, name: '住宅A', kind: 'house', x: -5, z: -10, height: 2 },
  { id: 3, name: '住宅B', kind: 'house', x: 0, z: -10, height: 2 },
  { id: 4, name: '住宅C', kind: 'house', x: 5, z: -10, height: 2 },
  { id: 5, name: '発電所B', kind: 'power', x: 10, z: -10, height: 2 },

  // z = -5
  { id: 6, name: '住宅D', kind: 'house', x: -10, z: -5, height: 2 },
  { id: 7, name: '住宅E', kind: 'house', x: -5, z: -5, height: 2 },
  { id: 8, name: '学校A', kind: 'school', x: 0, z: -5, height: 3 },
  { id: 9, name: '公園A', kind: 'park', x: 5, z: -5, height: 0.2 },
  { id: 10, name: '病院A', kind: 'hospital', x: 10, z: -5, height: 4 },

  // z = 0(中央 x=0 は広場)
  { id: 11, name: '住宅F', kind: 'house', x: -10, z: 0, height: 2 },
  { id: 12, name: '住宅G', kind: 'house', x: -5, z: 0, height: 2 },
  { id: 13, name: 'オフィスA', kind: 'office', x: 5, z: 0, height: 5 },
  { id: 14, name: 'オフィスB', kind: 'office', x: 10, z: 0, height: 6 },

  // z = 5
  { id: 15, name: '住宅H', kind: 'house', x: -10, z: 5, height: 2 },
  { id: 16, name: 'オフィスC', kind: 'office', x: -5, z: 5, height: 4 },
  { id: 17, name: 'オフィスD', kind: 'office', x: 0, z: 5, height: 5 },
  { id: 18, name: 'オフィスE', kind: 'office', x: 5, z: 5, height: 4 },
  { id: 19, name: '商業施設A', kind: 'shop', x: 10, z: 5, height: 3 },

  // 手前の列 z = 10(右端 x=10 は空き地)
  { id: 20, name: '公園B', kind: 'park', x: -10, z: 10, height: 0.2 },
  { id: 21, name: '商業施設B', kind: 'shop', x: -5, z: 10, height: 3 },
  { id: 22, name: '商業施設C', kind: 'shop', x: 0, z: 10, height: 3 },
  { id: 23, name: '病院B', kind: 'hospital', x: 5, z: 10, height: 4 },
]
