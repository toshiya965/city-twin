# City Twin

3Dの仮想都市で電力不足を体験し、**予算内の施策で解決策を探す**デジタルツイン風のシミュレーターです。猛暑日や寒波などのシナリオを選んで施策を実行し、結果を3D・表・グラフで比較できます。

## ▶ デモ: <https://city-twin.onrender.com>

無料のサーバーで公開しているため、しばらくアクセスがない状態から開くと、**表示に1分ほどかかることがあります**。そのままお待ちください。実行結果は、サーバーが再起動すると消えます。

![画面](docs/images/screen.png)

> 電力の数値は実測の統計ではなく、仮定に基づく擬似データです。

## できること

- 23棟の街区を3Dで表示。窓の色と明るさが電力を表し、電力が足りないと建物が停電する
- 4つのシナリオ(通常日・猛暑日・寒波・送電トラブル)と4つの施策(太陽光増設・屋上緑化・空調設定の緩和・ピークカット)
- 施策には導入費用があり、予算内ではすべてを選べない
- 実行結果を保存し、2つの結果を比較(不足量・停電・料金・CO₂など)
- 時刻の再生(WebSocket)、昼夜と天候の表現、建物ごとの1日の推移グラフ

## 3分で試す

1. 開くと猛暑日の14時。一部の建物が停電している
2. 「屋上緑化」「空調の設定温度を緩和」「ピークカット」を選んで実行する
3. 「Aを表示」「Bを表示」で街を見比べ、表とグラフで差を確認する
4. 「▶ 再生」で1日の変化を見る。シナリオを「送電トラブル」に変えると、有効な施策が変わる

## 構成

```mermaid
flowchart LR
  UI["画面<br>React + TypeScript<br>React Three Fiber"]
  API["API<br>FastAPI"]
  ENGINE["計算<br>engine.py<br>(DBに依存しない)"]
  DB[("DB<br>MariaDB / SQLite")]
  UI -- "REST: 条件の実行・結果の取得" --> API
  API -- "WebSocket: 1時刻ずつ配信" --> UI
  API --> ENGINE
  API <--> DB
```

| 層 | 主なファイル |
|---|---|
| 画面 | `frontend/src/`(状態は `App.tsx`、表示は `components/`) |
| API・保存・配信 | `backend/main.py`、`runs.py`、`live.py` |
| 計算 | `backend/engine.py`、`simulation.py`、`scenarios.py`、`profiles.py` |
| DBの定義 | `backend/models.py` |

## 設計の判断

| 判断 | 理由 |
|---|---|
| 計算を、DBやAPIから切り離した純粋な関数にする | DBなしで速くテストでき、API・初期データ作成・確認スクリプトで同じ計算を使える |
| 乱数の種を固定する | 同じ条件なら同じ結果になり、比較の差が偶然でないと言える |
| 同じ条件の実行結果は1件だけ保存(DBの一意制約) | 結果は毎回同じ。公開しても保存件数が増え続けない |
| 予算超過はAPIで拒否する | 画面の制限は、APIを直接呼べば回避できる |
| 1日分をまとめて取得し、再生はWebSocketで配信 | スライダーを滑らかにしつつ、時間が流れる体験を作る |
| 建物は外部の3Dモデルを使わず、コードで生成 | 窓の明かりや停電など、データと見た目を直接結び付けられる。素材の権利確認も不要 |
| シナリオと施策はデータとして定義 | 種類を増やすときに、分岐を書き足さなくて済む |

## 主な仮定と限界

- 消費電力 = 基準ピーク × 時間帯の割合 × 気温の補正 × ゆらぎ(±5%)
- 太陽光の発電量は、雲量1(空一面の雲)で8割減る。画面の雲は雲量に合わせた演出で、個々の位置や大きさは影響しない
- 電力が不足すると、住宅 → 商業 → オフィス → 学校 → 病院の順に停電させる(実際の運用とは異なる)
- 料金(30円/kWh)とCO₂(0.43kg/kWh)は、変電所から受けた電力にのみかかる。不足が多いほど料金は安く見える
- 時刻の再生は、保存した結果を配信するもので、実際のセンサーのデータではない

## 開発の進め方とAIの利用

学習を目的とした個人制作で、AIのコーディング支援(Claude Code)を使っています。

- 序盤(環境構築、最初の3D表示、DBとAPI、基本の計算)は、Claude Codeが示したコードを自分で入力し、動作を確認しました
- 途中からは、Claude Codeがコードを書き、自分は動作の確認と、方向性や仕様の判断をしています
- 自分で判断した例: 舞台と建物の構成、技術の組み合わせ(Python + MySQL)、予算の仕組みの採用、電力を建物全体の色ではなく窓の明かりで示すデザイン

企画と開発の記録は [docs/plan.md](docs/plan.md) と [docs/devlog.md](docs/devlog.md) にあります。

## 起動手順(Windows)

### 初回のみ

1. MySQL(MariaDB)に、DB `city_twin` と専用ユーザーを作成する
2. `backend/.env.example` を `backend/.env` にコピーし、パスワードを設定する
3. `backend/` で実行する

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe create_tables.py
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\python.exe generate.py
```

4. `frontend/` で `npm install`

### 毎回

1. MySQL(MariaDB)を起動する
2. `backend/` で `.\.venv\Scripts\python.exe -m uvicorn main:app --reload`
3. 別のターミナルの `frontend/` で `npm run dev`
4. <http://localhost:5173> を開く。API仕様書は <http://127.0.0.1:8000/docs>

テーブル定義を変えた場合は `reset_db.py`(全テーブルを作り直す)→ `seed.py` → `generate.py`。計算ルールや数値を変えた場合は `generate.py`。

### テスト

`backend/` で `test_simulation.py`、`test_engine.py`、`test_api.py` を実行する(MySQLは不要)。GitHubでは、テスト・画面のビルド・コンテナの起動確認を自動で実行する。

## 公開版の構成

[Dockerfile](Dockerfile) で画面をビルドし、1つのサーバーが画面・API・WebSocketを同じURLで配る。DBはSQLiteで、起動のたびにデータを作り直す。

| 環境変数 | 意味 |
|---|---|
| `DATABASE_URL` | DBの接続先。指定がなければ `DB_*` から MySQL の接続先を組み立てる |
| `STATIC_DIR` | 配信する画面のフォルダ(開発では指定しない) |
| `ALLOWED_ORIGINS` | 別のURLで動く画面を許可する一覧(カンマ区切り) |
| `VITE_API_URL` | 画面のビルド時に、APIを別のURLにする場合に指定 |
