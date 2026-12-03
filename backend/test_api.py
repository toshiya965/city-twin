# APIのテスト。メモリ上のSQLiteを使うので、MariaDBがなくても実行でき、実データに触れない。

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base
from main import app, get_db
from models import Building, BuildingKind, Measurement, SimulationRun
from seed_data import BUILDINGS, KINDS

engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
TestSession = sessionmaker(bind=engine)
Base.metadata.create_all(engine)
with TestSession() as db:
    db.add_all([BuildingKind(**k) for k in KINDS])
    db.add_all([Building(**b) for b in BUILDINGS])
    db.commit()


def get_test_db():
    with TestSession() as db:
        yield db


app.dependency_overrides[get_db] = get_test_db
client = TestClient(app)


def check_true(label, condition):
    assert condition, f"NG {label}"
    print(f"OK {label}")


def post(scenario, measures):
    return client.post("/runs", json={"scenario_code": scenario, "measure_codes": measures})


def count(model):
    with TestSession() as db:
        return db.scalar(select(func.count()).select_from(model))


catalog = client.get("/catalog").json()
check_true("条件の一覧", len(catalog["scenarios"]) == 4 and len(catalog["measures"]) == 4)

first = post("heatwave", ["peakcut", "greening"])
body = first.json()
check_true("実行すると201", first.status_code == 201)
check_true("施策は並べ替えて保存", body["measure_codes"] == ["greening", "peakcut"])
check_true("導入費用", body["investment_man_yen"] == 5000)
check_true("96点と23棟", len(body["demand_kw"]) == 96 and len(body["power_kw"]) == 23)
check_true("停電の情報も返す", len(body["served"]) == 23 and all(len(v) == 96 for v in body["served"].values()))
check_true("計測値は2208件", count(Measurement) == 2208)

again = post("heatwave", ["greening", "peakcut", "greening"])
check_true("同じ条件は200で同じ結果", again.status_code == 200 and again.json()["id"] == body["id"])
check_true("重複して保存しない", count(SimulationRun) == 1 and count(Measurement) == 2208)

check_true("予算超過は422", post("normal", list(m["code"] for m in catalog["measures"])).status_code == 422)
check_true("不明なシナリオは422", post("abc", []).status_code == 422)
check_true("不明な施策は422", post("normal", ["abc"]).status_code == 422)
check_true("失敗した実行は保存しない", count(SimulationRun) == 1)

post("normal", [])
runs = client.get("/runs").json()
check_true("一覧は新しい順", [r["scenario_code"] for r in runs] == ["normal", "heatwave"])
check_true("詳細を取得", client.get(f"/runs/{body['id']}").json()["demand_kw"] == body["demand_kw"])
check_true("存在しない結果は404", client.get("/runs/999").status_code == 404)

normal = client.get(f"/runs/{runs[0]['id']}").json()
check_true("通常日の14時は以前と同じ需要", round(normal["demand_kw"][56]) == 2281)
check_true("変電所の基準は能力と同じ", normal["peak_kw"]["5"] == 2500)

# WebSocket配信
import main
import live

main.SessionLocal = TestSession  # 配信は専用のDB接続を使うので、テスト用に差し替える
live.TICK_SECONDS = 0.01
ORIGIN = {"origin": "http://localhost:5173"}
run_id = normal["id"]


def receive_until(ws, predicate, limit=200):
    messages = []
    for _ in range(limit):
        message = ws.receive_json()
        messages.append(message)
        if predicate(message):
            return messages
    raise AssertionError("条件に合うメッセージが届きません")


with client.websocket_connect(f"/ws/runs/{run_id}", headers=ORIGIN) as ws:
    ws.send_json({"action": "seek", "slot": 0})
    first = ws.receive_json()
    check_true("seekで0時の1コマが届く", first["type"] == "frame" and first["slot"] == 0)
    check_true("1コマに全建物の電力と停電の情報", len(first["power_kw"]) == 23 and len(first["served"]) == 23)

    ws.send_json({"action": "seek", "slot": 56})
    check_true("seekで、その時刻が1コマ届く", ws.receive_json()["slot"] == 56)

    ws.send_json({"action": "play", "slot": 90})
    messages = receive_until(ws, lambda m: m["type"] == "end")
    slots = [m["slot"] for m in messages if m["type"] == "frame"]
    check_true("再生すると時刻が1つずつ進む", slots == list(range(90, 96)))
    check_true("最後まで届くとendが来る", messages[-1] == {"type": "end"})

    ws.send_json({"action": "play"})
    check_true("最後まで再生した後のplayは、最初から", ws.receive_json()["slot"] == 0)
    ws.send_json({"action": "pause"})
    ws.send_json({"action": "nonsense", "slot": "x"})  # 不正な命令は無視される
    ws.send_json({"action": "seek", "slot": 5})
    after = receive_until(ws, lambda m: m["type"] == "frame" and m["slot"] == 5)
    check_true("一時停止と不正な命令の後も、seekに応答する", after[-1]["slot"] == 5)

with client.websocket_connect(f"/ws/runs/{run_id}", headers=ORIGIN) as ws:
    ws.send_json({"action": "seek", "slot": 56})
    frame = receive_until(ws, lambda m: m["type"] == "frame" and m["slot"] == 56)[-1]
    check_true("配信の需要は、結果の詳細と同じ", frame["demand_kw"] == normal["demand_kw"][56])

try:
    with client.websocket_connect(f"/ws/runs/{run_id}", headers={"origin": "http://evil.example"}):
        raise AssertionError("NG 許可していない接続元が接続できた")
except Exception as e:
    check_true("許可していない接続元は拒否する", "AssertionError" not in type(e).__name__)

try:
    with client.websocket_connect("/ws/runs/999", headers=ORIGIN) as ws:
        ws.receive_json()
    raise AssertionError("NG 存在しない結果に接続できた")
except Exception as e:
    check_true("存在しない結果は拒否する", "AssertionError" not in type(e).__name__)

check_true("同じサーバーが配る画面からは接続できる", main.is_allowed_origin("https://demo.example", "demo.example"))
check_true("開発用の画面からは接続できる", main.is_allowed_origin("http://localhost:5173", "127.0.0.1:8000"))
check_true("別のサイトからは接続できない", not main.is_allowed_origin("https://evil.example", "demo.example"))
check_true("接続元が不明なら接続できない", not main.is_allowed_origin(None, "demo.example"))
check_true("生存確認のURL", client.get("/health").json() == {"status": "ok"})

print("すべて成功")
