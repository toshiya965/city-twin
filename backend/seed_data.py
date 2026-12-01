# DBに最初に入れるデータ(フロントの data/buildings.ts, data/kindStyles.ts と同じ内容)

KINDS = [
    {"code": "house", "label": "住宅", "color": "#f2a65a"},
    {"code": "office", "label": "オフィス", "color": "#5aa9e6"},
    {"code": "shop", "label": "商業施設", "color": "#e6c84f"},
    {"code": "hospital", "label": "病院", "color": "#e8e8e8"},
    {"code": "park", "label": "公園", "color": "#5fbf6a"},
    {"code": "solar", "label": "太陽光発電", "color": "#7e57c2"},
    {"code": "substation", "label": "変電所", "color": "#9e9e9e"},
    {"code": "school", "label": "学校", "color": "#e0605a"},
]

BUILDINGS = [
    # 奥の列 z = -10
    {"id": 1, "name": "太陽光発電所", "kind_code": "solar", "x": -10, "z": -10, "height": 2, "capacity_kw": 400},
    {"id": 2, "name": "住宅A", "kind_code": "house", "x": -5, "z": -10, "height": 2},
    {"id": 3, "name": "住宅B", "kind_code": "house", "x": 0, "z": -10, "height": 2},
    {"id": 4, "name": "住宅C", "kind_code": "house", "x": 5, "z": -10, "height": 2},
    {"id": 5, "name": "変電所", "kind_code": "substation", "x": 10, "z": -10, "height": 2, "capacity_kw": 2500},
    # z = -5
    {"id": 6, "name": "住宅D", "kind_code": "house", "x": -10, "z": -5, "height": 2},
    {"id": 7, "name": "住宅E", "kind_code": "house", "x": -5, "z": -5, "height": 2},
    {"id": 8, "name": "学校A", "kind_code": "school", "x": 0, "z": -5, "height": 3},
    {"id": 9, "name": "公園A", "kind_code": "park", "x": 5, "z": -5, "height": 0.2},
    {"id": 10, "name": "病院A", "kind_code": "hospital", "x": 10, "z": -5, "height": 4},
    # z = 0
    {"id": 11, "name": "住宅F", "kind_code": "house", "x": -10, "z": 0, "height": 2},
    {"id": 12, "name": "住宅G", "kind_code": "house", "x": -5, "z": 0, "height": 2},
    {"id": 13, "name": "オフィスA", "kind_code": "office", "x": 5, "z": 0, "height": 5},
    {"id": 14, "name": "オフィスB", "kind_code": "office", "x": 10, "z": 0, "height": 6},
    # z = 5
    {"id": 15, "name": "住宅H", "kind_code": "house", "x": -10, "z": 5, "height": 2},
    {"id": 16, "name": "オフィスC", "kind_code": "office", "x": -5, "z": 5, "height": 4},
    {"id": 17, "name": "オフィスD", "kind_code": "office", "x": 0, "z": 5, "height": 5},
    {"id": 18, "name": "オフィスE", "kind_code": "office", "x": 5, "z": 5, "height": 4},
    {"id": 19, "name": "商業施設A", "kind_code": "shop", "x": 10, "z": 5, "height": 3},
    # 手前の列 z = 10
    {"id": 20, "name": "公園B", "kind_code": "park", "x": -10, "z": 10, "height": 0.2},
    {"id": 21, "name": "商業施設B", "kind_code": "shop", "x": -5, "z": 10, "height": 3},
    {"id": 22, "name": "商業施設C", "kind_code": "shop", "x": 0, "z": 10, "height": 3},
    {"id": 23, "name": "病院B", "kind_code": "hospital", "x": 5, "z": 10, "height": 4},
]
