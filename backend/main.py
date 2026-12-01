from fastapi import Depends, FastAPI,HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

from database import SessionLocal
from models import Building, Measurement, Weather
from profiles import PEAK_KW, SUPPLY_KINDS
from schemas import BuildingOut, DayOut

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods = ["GET"],
    allow_headers = ["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def read_root():
    return{"message":"Hello, City Twin!"}

@app.get("/buildings",response_model=list[BuildingOut])
def list_buildings(db:Session = Depends(get_db)):
    return db.scalars(select(Building).order_by(Building.id)).all()

@app.get("/scenarios/{scenario_code}/day", response_model=DayOut)
def get_day(scenario_code: str, db: Session = Depends(get_db)):
    weather = db.scalars(
        select(Weather).where(Weather.scenario_code == scenario_code).order_by(Weather.slot)
    ).all()
    if not weather:
        raise HTTPException(status_code=404, detail="シナリオのデータがありません")

    rows = db.execute(
        select(Measurement.building_id, Measurement.slot, Measurement.power_kw, Building.kind_code)
        .join(Building, Measurement.building_id == Building.id)
        .where(Measurement.scenario_code == scenario_code)
        .order_by(Measurement.building_id, Measurement.slot)
    ).all()

    demand = [0.0] * len(weather)
    supply = [0.0] * len(weather)
    power: dict[int, list[float]] = {}

    for building_id, slot, value, kind_code in rows:
        power.setdefault(building_id, []).append(value)
        if kind_code in SUPPLY_KINDS:
            supply[slot] += value
        else:
            demand[slot] += value

    peak_kw = {
        b.id: b.capacity_kw if b.kind_code in SUPPLY_KINDS else PEAK_KW[b.kind_code]
        for b in db.scalars(select(Building)).all()
    }

    return DayOut(
        scenario_code=scenario_code,
        temperatures=[w.temperature for w in weather],
        demand_kw=demand,
        supply_kw=supply,
        power_kw=power,
        peak_kw=peak_kw,
    )
