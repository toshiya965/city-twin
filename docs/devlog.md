# 作業記録(devlog)

作業の終わりに数行書く。次回「どこまで進んだか」をすぐ思い出すための記録。
形式: 日付 / やったこと / 学んだこと・つまずき / 次にやること

---

## 2026-11-04 段階0: 準備

- やったこと
  - 環境確認: Node v24.22.0 / npm 11.19.1 / Python 3.13.3 / Git 2.54.0 / VS Code 1.143.0
  - MySQLはXAMPP付属のMariaDB 10.4.32(`C:\xampp\mysql`)。サービス`mysql`は停止中、PATH未登録
  - プロジェクト`city-twin`を作成し、`git init`、docs・README・.gitignoreを配置
  - バックエンドのHello World: `backend/.venv`にFastAPI 0.162 / uvicorn 0.54を導入。`backend/main.py`を自分で作成し、ブラウザで動作確認
  - フロントのHello World: Vite 8 + React 19 + TypeScriptの雛形を作成。three / @react-three/fiber / drei を導入。`App.tsx`を自分で書き、3Dの箱(tomato色)がマウスで回せることを確認
  - DB: XAMPPのMariaDBを起動し、専用DB`city_twin`と専用ユーザー`city_twin_user`を作成(既存のempdb等には触れていない)。接続情報は`backend/.env`(Git管理外)、雛形は`.env.example`
  - `SQLAlchemy` / `PyMySQL` / `python-dotenv`を導入し、`backend/db_check.py`を自分で書いてPythonからの接続成功を確認。`requirements.txt`を作成
- 学んだこと・つまずき
  - `.venv`はライブラリ置き場。自分のコード(`main.py`)は`backend`直下に置く(最初は`.venv`内に作りかけた)
  - `<Canvas>`の中はHTMLではなく、threeの部品(`mesh`、`boxGeometry`など)を書く
  - `mesh` = 形(geometry) + 素材(material)
  - パスワード等はコードに書かず`.env`に置き、`.gitignore`で除外する。接続URLは`mysql+pymysql://ユーザー:パスワード@ホスト:ポート/DB名`
  - `.env`を読むため、スクリプトは`backend`フォルダで実行する
- 段階0 完了(フロント・バックエンド・DBがそれぞれ単体で動作)
- 次にやること
  - 段階1: 箱を複数並べて街区にする、建物クリックで名前表示
  - GitHubアカウントの用意(段階4.5までに)

## 2026-11-06 段階1: 静的な3D街区

- やったこと
  - 地面(`planeGeometry`を-90度回転)と箱を配置。配列と`map`で繰り返し描画
  - データと表示を分離: `src/types.ts`(型)、`src/data/buildings.ts`(23棟のデータ)、`src/data/kindStyles.ts`(種類ごとの色・表示名)
  - `useState`でクリック選択を実装。選択中は発光(`emissive`)、名前を左上のパネルに表示。地面クリックで解除
  - 5x5格子(間隔5)に23棟を配置(住宅8・オフィス5・商業3・病院2・公園2・発電2・学校1、中央は広場)
- 学んだこと・つまずき
  - 座標は y が上。箱の`position`は中心なので、y = 高さ/2 で地面に立つ
  - `map`には`key`が必須。型(`type`)とユニオン型で、綴りミスや書き忘れを赤線で検出できる
  - `Record<ユニオン型, 値>`は、全種類の書き漏れを型エラーにしてくれる
  - 3Dでは`e.stopPropagation()`で、クリックが奥の物体に伝わるのを止める
  - **ファイル名の大文字小文字**: `KindStyles.ts`と`kindStyles.ts`でimportが食い違い、`npm run build`の型エラーで発覚。Windowsは区別せず動くが、公開先のLinuxでは壊れる。ファイル名は小文字始まりで統一する
  - `npm run build`は動作確認だけでは見えない問題を拾う。コミット前に流す習慣にする
- 段階1 完了(街区を回して見られ、建物をクリックで選択できる)
- 次にやること
  - 段階2: バックエンドとDB(建物テーブル設計、FastAPIで建物一覧API、フロントで取得して描画)
  - GitHubアカウントの用意(段階4.5までに)

## 2026-11-19 段階2(前半): DBとAPI

- やったこと
  - テーブル設計: `building_kinds`(種類。code主キー、label、color)と`buildings`(id主キー、name、kind_code外部キー、x、z、height)の2テーブル。種類を別テーブルにしたのは、段階3で電力パターンの列を足しやすくするため
  - SQLAlchemyのモデル(`models.py`)、接続設定(`database.py`)、テーブル作成(`create_tables.py`)
  - seed(`seed.py` + `seed_data.py`): 全削除→再登録で何度でも同じ結果になる(冪等)。外部キーのエラーも体験
  - `GET /buildings`(FastAPI + Pydanticスキーマ`schemas.py`)。種類の情報を入れ子で返す
  - 役目を終えた`db_check.py`を削除
- 学んだこと・つまずき
  - 開発を始める前に**MariaDBを起動する**(XAMPPのStart)。停止中は`WinError 10061`(接続拒否)になる。コードの問題ではない
  - ターミナルの日本語の文字化けは表示だけの問題のことが多い。`HEX()`で16進数を見ればデータが壊れているか判別できる(UTF-8の「公」=`E585AC`)。ブラウザや`/docs`では正しく見える
  - `Internal Server Error`の原因はブラウザではなく、サーバーを動かしているターミナルのトレースバックにある。今回はスキーマの`y:float`が`z:float`の書き間違いで、`Field required`と出た
  - `response_model`は、DBのデータがAPIの約束(スキーマ)を満たすかを毎回検証してくれる
  - 削除は「建物→種類」、登録は「種類→建物」の順(外部キーの制約)
- 次にやること
  - 2-5: フロントでAPIから取得して描画(CORS、fetch、useEffect)
  - GitHubアカウントの用意(段階4.5までに)

## 2026-11-26 段階2(後半): フロントとAPIの接続

- やったこと
  - FastAPIにCORS許可を追加(`localhost:5173`からのGETのみ)
  - `src/api.ts`で`fetchBuildings()`を作成し、`useEffect`で取得して描画。取得失敗は画面に表示
  - 型をAPIの形に変更し、フロント側の固定データ(`data/buildings.ts`、`data/kindStyles.ts`)を削除。READMEに起動手順を追記
- 学んだこと・つまずき
  - ポートが違うだけで「別の住所」扱いになり、CORSの許可が必要
  - `add_middleware`を`add_api_route`と書き間違え、`unexpected keyword argument`になった。引数でなく呼んでいる関数が違う場合がある
  - JSXの表示用の式は`return`の中に書く。外に書くと何も表示されず、lintの`no-unused-expressions`が出る
  - `useEffect(..., [])`の`[]`は「最初に1回だけ」の指定
- 段階2 完了(建物情報が DB → API → 3D の経路で表示される)
- 次にやること
  - 段階3: 擬似センサー(電力・温度の生成)、色分け、時刻スライダー、昼夜表現
  - GitHubアカウントの用意(段階4.5までに)

## 2026-11-26 段階3(3-1, 3-2): 電力データの生成ルール

- 設計の決定
  - 15分刻み(1日96点)。消費電力 = 基準ピーク × 時間帯の割合(線形補間) × 気温の補正 × ゆらぎ(±5%)
  - 通常日の気温は最低18℃(5時)〜最高26℃(14時)。猛暑日は最低・最高の引数を変える
  - ゆらぎは固定シードの乱数。シナリオ間の差が偶然でないことを保証する。種に気温やシナリオ名は含めない
  - 供給側: 発電所A=太陽光(6〜18時、正午が最大)、発電所B=変電所(上限つき)
  - 数値は実測の統計ではなく仮定
- やったこと
  - `profiles.py`(設定)、`simulation.py`(DB・APIに依存しない計算関数)、`test_simulation.py`、`preview.py`(需要の確認用)
- 学んだこと・つまずき
  - `"f{x}"`と`f"{x}"`は別物。fが引用符の中だと値が埋め込まれず、エラーも出ない。テストがあったので気づけた
  - 計算を画面やDBから分離すると、数秒でテストできる
- 次にやること
  - 3-3: 供給量の数値決定、計測値テーブル、太陽光・変電所の種類分け

## 2026-12-01 段階3(3-3): 計測値の保存

- やったこと
  - 供給能力を決定: 太陽光400kW(正午の最大)、変電所2,500kW。`buildings.capacity_kw`に保持し、種類を`solar`と`substation`に分割
  - `measurements`(主キー: scenario_code, building_id, slot)と`weather`テーブルを追加。`slot`は15分刻みの0〜95
  - `reset_db.py`(テーブル作り直し)、`generate.py`(通常日の2,208件を生成して保存)
  - 14時の通常日: 需要2,281kW / 供給2,846kW
- 学んだこと・つまずき
  - `create_all`は既存テーブルの列を変更しない。今は作り直しで対応(実務ではAlembicなどのマイグレーション)
  - 乱数の種を文字列で作ると、`12`と`12.0`で別の値になる。`float()`でそろえ、テストを追加した
  - `SUM`と`GROUP BY`で需要と供給を集計できる
- 次にやること
  - 3-4: 計測値を取得するAPI

## 2026-12-01 段階3(3-4): 1日分を返すAPI

- やったこと
  - `GET /scenarios/{scenario_code}/day`: 気温・需要・供給(各96点)と建物ごとの電力をまとめて返す。スライダーを滑らかに動かすため、1時刻ずつではなく1日分を一括取得(約44KB)
  - 需要と供給の合計はバックエンドで計算。存在しないシナリオは404
  - 検証: 14時は26.0℃、需要2,281kW、供給2,846kW。通常日の電力不足は0回
- 学んだこと
  - パスパラメータ、`HTTPException`、JOINで1回にまとめて取得する(N+1問題を避ける)
- 次にやること
  - 3-5: 時刻スライダーと、電力に応じた色分け

## 2026-12-01 段階3(3-5): 時刻スライダーと色分け

- 進め方の変更: 以後、コードはClaude Codeが書き、自分は動作を確認する(設計の理由は説明できるようにする)
- やったこと
  - 時刻スライダー、気温・需要・供給・余裕/不足の表示
  - 「電力」「種類」の表示切り替えと凡例。電力の色は建物ごとの基準ピークに対する割合(太陽光・変電所・公園は種類の色)
  - `App.tsx`(状態管理)と`components/`(City, TimePanel, ModePanel)に分割。APIに`peak_kw`を追加
  - ブラウザで動作確認: 問題なし
- 次にやること
  - 3-6: 昼夜の表現
