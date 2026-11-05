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
- 学んだこと・つまずき
  - `.venv`はライブラリ置き場。自分のコード(`main.py`)は`backend`直下に置く(最初は`.venv`内に作りかけた)
  - `<Canvas>`の中はHTMLではなく、threeの部品(`mesh`、`boxGeometry`など)を書く
  - `mesh` = 形(geometry) + 素材(material)
- 次にやること
  - MariaDBを起動し、Pythonから接続確認(段階0の残り)
  - 段階1: 箱を複数並べて街区にする、建物クリックで名前表示
