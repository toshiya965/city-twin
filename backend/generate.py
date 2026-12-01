from sqlalchemy import delete, func, select

from database import SessionLocal
from models import Building, Measurement, Weather
from simulation import power_kw, solar_kw, temperature

SLOTS_PER_DAY = 96  # 15分刻みで1日分


def building_power(building: Building, hour: float, temp: float) -> float:
    """建物の電力(kW)。発電設備は供給量、それ以外は消費電力を返す。"""
    if building.kind_code == "solar":
        return solar_kw(hour, building.capacity_kw)
    if building.kind_code == "substation":
        return building.capacity_kw
    return power_kw(building.kind_code, building.id, hour, temp)


def generate(scenario_code: str, t_min: float, t_max: float) -> None:
    with SessionLocal() as session:
        buildings = session.scalars(select(Building)).all()

        # 同じシナリオの古いデータを消してから入れ直す
        session.execute(delete(Measurement).where(Measurement.scenario_code == scenario_code))
        session.execute(delete(Weather).where(Weather.scenario_code == scenario_code))

        for slot in range(SLOTS_PER_DAY):
            hour = slot / 4
            temp = temperature(hour, t_min, t_max)
            session.add(Weather(scenario_code=scenario_code, slot=slot, temperature=temp))

            for b in buildings:
                session.add(
                    Measurement(
                        scenario_code=scenario_code,
                        building_id=b.id,
                        slot=slot,
                        power_kw=building_power(b, hour, temp),
                    )
                )

        session.commit()

        count = session.scalar(
            select(func.count())
            .select_from(Measurement)
            .where(Measurement.scenario_code == scenario_code)
        )
        print(f"{scenario_code}: 計測値 {count} 件を保存しました")


if __name__ == "__main__":
    generate("normal", 18.0, 26.0)