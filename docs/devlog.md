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
