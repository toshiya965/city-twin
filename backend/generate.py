# 保存済みの結果をすべて消し、各シナリオの「施策なし」を作り直す。
# 計算ルールや数値を変えたときも実行する。

from sqlalchemy import delete

from database import SessionLocal
from models import Measurement, RunSlot, SimulationRun
from runs import create_run
from scenarios import SCENARIOS

if __name__ == "__main__":
    with SessionLocal() as db:
        for model in (Measurement, RunSlot, SimulationRun):
            db.execute(delete(model))
        db.commit()

        for scenario in SCENARIOS.values():
            run, _ = create_run(db, scenario.code, [])
            print(f"{scenario.label}: 保存しました(不足 {run.shortage_kwh:.0f} kWh)")
