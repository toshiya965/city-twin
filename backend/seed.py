from sqlalchemy import delete, func, select

from database import SessionLocal
from models import Building, BuildingKind, Measurement, RunSlot, SimulationRun
from seed_data import BUILDINGS, KINDS

with SessionLocal() as session:
    # 建物が変わると過去の結果は使えないので、一緒に消す。外部キーの参照元から順に消す
    for model in (Measurement, RunSlot, SimulationRun, Building, BuildingKind):
        session.execute(delete(model))

    # 種類 → 建物の順に入れる
    session.add_all([BuildingKind(**k) for k in KINDS])
    session.add_all([Building(**b) for b in BUILDINGS])

    session.commit()

    kinds = session.scalar(select(func.count()).select_from(BuildingKind))
    buildings = session.scalar(select(func.count()).select_from(Building))
    print(f"登録完了: 種類 {kinds} 件 / 建物 {buildings} 件")
