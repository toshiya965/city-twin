from sqlalchemy import delete,func,select
from database import SessionLocal
from models import  Building,BuildingKind, Measurement
from seed_data import BUILDINGS, KINDS

with SessionLocal() as session:
    #外部キーの関係で、建物→種類の順に消す
    session.execute(delete(Measurement))
    session.execute(delete(Building))
    session.execute(delete(BuildingKind))
    #種類→　建物の順に入れる
    session.add_all([BuildingKind(**k) for k in KINDS])
    session.add_all([Building(**b) for b in BUILDINGS])

    session.commit()

    kinds = session.scalar(select(func.count()).select_from(BuildingKind))
    buildings = session.scalar(select(func.count()).select_from(Building))
    print(f"登録完了：種類{kinds}件/建物{buildings}件")
