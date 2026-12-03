# City Twin(仮)

3Dの仮想都市で、電力・温度などのデータを可視化し、シナリオ(猛暑・停電など)と施策を切り替えて結果を比較できるデジタルツイン管理システム。

> 開発中(MVP完成: シナリオと施策を選んで実行し、結果を3D・表・グラフで比較できる)。詳細な企画と計画は [docs/plan.md](docs/plan.md)、作業記録は [docs/devlog.md](docs/devlog.md) を参照。

## 技術構成(予定)

- フロントエンド: React + TypeScript + Three.js(React Three Fiber)
- バックエンド: Python + FastAPI
- データベース: MySQL(開発環境はXAMPP付属のMariaDB)
- リアルタイム通信: WebSocket

## 起動手順(Windows)

### 初回のみ

1. DB `city_twin` と専用ユーザーを作成する。
2. `backend/.env.example` を `backend/.env` にコピーし、パスワードを設定する。
3. バックエンドの準備と初期データの登録(`backend/` で実行)。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe create_tables.py
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\python.exe generate.py
```

時刻の再生は、保存した結果をサーバーからWebSocketで1時刻ずつ配信する「配信を模した再生」で、実際のセンサーからのデータではない。

天気はシナリオごとに決めた雲量(猛暑日=快晴、通常日・送電トラブル=晴れ時々くもり、寒波=くもり)で表し、雲量に応じて太陽光の発電量が減る(雲量1で8割減。数値は仮定)。画面の雲は雲量に合わせた演出で、雲の位置や大きさは発電量に影響しない。

電力が不足したときは、優先度の低い建物から停電させる(住宅 → 商業 → オフィス → 学校 → 病院)。この優先順位は仮定であり、実際の運用とは異なる。

テーブル定義を変更した場合は `reset_db.py`(テーブルを削除して作り直す。データは消える)→ `seed.py` → `generate.py` の順に実行する。電力の数値は実測の統計ではなく、仮定に基づく擬似データ。

4. フロントエンドの準備(`frontend/` で `npm install`)。

### 毎回

1. MariaDB(MySQL)を起動する(XAMPPの「Start」)。
2. バックエンド(`backend/` で実行): `.\.venv\Scripts\python.exe -m uvicorn main:app --reload`
3. フロントエンド(別のターミナルで `frontend/` で実行): `npm run dev`
4. ブラウザで <http://localhost:5173> を開く。API仕様書は <http://127.0.0.1:8000/docs>。

## 公開版の構成

[Dockerfile](Dockerfile) で画面をビルドし、1つのAPIサーバーが画面・API・WebSocketを同じURLで配る。公開版のDBは SQLite で、起動のたびにデータを作り直す(閲覧者の実行結果は再起動で消える)。開発は MariaDB を使う。

| 環境変数 | 意味 | 初期値 |
|---|---|---|
| `DATABASE_URL` | DBの接続先。指定がなければ `DB_*` から MySQL の接続先を組み立てる | (公開版は SQLite) |
| `STATIC_DIR` | 配信する画面のフォルダ | 指定なし(開発では配信しない) |
| `ALLOWED_ORIGINS` | 別のURLで動く画面を許可する場合の一覧(カンマ区切り) | 開発用の画面 |
| `VITE_API_URL` | 画面のビルド時に、APIを別のURLにする場合 | 公開版は同じURL |

## ディレクトリ

- `frontend/` 画面と3D表示
- `backend/` API・データ生成・シミュレーション
- `docs/` 企画・設計・作業記録
