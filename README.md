# City Twin(仮)

3Dの仮想都市で、電力・温度などのデータを可視化し、シナリオ(猛暑・停電など)と施策を切り替えて結果を比較できるデジタルツイン管理システム。

> 開発中(段階0: 環境準備)。詳細な企画と計画は [docs/plan.md](docs/plan.md)、作業記録は [docs/devlog.md](docs/devlog.md) を参照。

## 技術構成(予定)

- フロントエンド: React + TypeScript + Three.js(React Three Fiber)
- バックエンド: Python + FastAPI
- データベース: MySQL(開発環境はXAMPP付属のMariaDB)
- リアルタイム通信: WebSocket

## ディレクトリ

- `frontend/` 画面と3D表示
- `backend/` API・データ生成・シミュレーション
- `docs/` 企画・設計・作業記録
