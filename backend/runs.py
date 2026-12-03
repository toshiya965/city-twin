"""シミュレーションの実行と、DBへの保存・読み出し"""
from sqlalchemy import insert, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from engine import BuildingSpec, simulate_day
from models import Building, Measurement, RunSlot, SimulationRun
from profiles import PEAK_KW, SUPPLY_KINDS
from scenarios import BUDGET_MAN_YEN, MEASURES, SCENARIOS, total_cost


class InvalidCondition(ValueError):
    """存在しないシナリオや施策、予算超過など、実行できない条件"""


def find_run(db: Session, scenario_code: str, measure_key: str) -> SimulationRun | None:
    return db.scalar(
        select(SimulationRun).where(
            SimulationRun.scenario_code == scenario_code,
            SimulationRun.measure_key == measure_key,
        )
    )


def create_run(
    db: Session, scenario_code: str, measure_codes: list[str]
) -> tuple[SimulationRun, bool]:
    """実行して保存する。戻り値は (結果, 新しく作ったか)。同じ条件があればそれを返す。"""
    if scenario_code not in SCENARIOS:
        raise InvalidCondition("存在しないシナリオです")
    codes = sorted(set(measure_codes))
    if any(code not in MEASURES for code in codes):
        raise InvalidCondition("存在しない施策です")
    investment = total_cost(codes)
    if investment > BUDGET_MAN_YEN:
        raise InvalidCondition(f"予算を超えています({investment}万円 / {BUDGET_MAN_YEN}万円)")

    key = ",".join(codes)
    existing = find_run(db, scenario_code, key)
    if existing:
        return existing, False

    buildings = [
        BuildingSpec(b.id, b.kind_code, b.capacity_kw)
        for b in db.scalars(select(Building).order_by(Building.id))
    ]
    result = simulate_day(buildings, SCENARIOS[scenario_code], [MEASURES[c] for c in codes])

    run = SimulationRun(
        scenario_code=scenario_code,
        measure_key=key,
        investment_man_yen=investment,
        **vars(result.summary),
    )
    try:
        db.add(run)
        db.flush()  # run.id を確定させる(まだコミットしない)
        db.execute(
            insert(RunSlot),
            [
                {
                    "run_id": run.id,
                    "slot": slot,
                    "temperature": t,
                    "cloud_cover": c,
                    "demand_kw": d,
                    "supply_kw": s,
                }
                for slot, (t, c, d, s) in enumerate(
                    zip(result.temperatures, result.cloud_cover, result.demand_kw, result.supply_kw)
                )
            ],
        )
        db.execute(
            insert(Measurement),
            [
                {
                    "run_id": run.id,
                    "building_id": building_id,
                    "slot": slot,
                    "power_kw": value,
                    "served": result.served[building_id][slot],
                }
                for building_id, values in result.power_kw.items()
                for slot, value in enumerate(values)
            ],
        )
        db.commit()
    except IntegrityError:
        # 同時に同じ条件が実行された場合は、先に保存された方を返す
        db.rollback()
        existing = find_run(db, scenario_code, key)
        if existing is None:
            raise
        return existing, False
    return run, True


def build_frames(day: dict) -> list[dict]:
    """1日分のデータを、時刻ごとの1コマ(配信する単位)に並べ替える。"""
    return [
        {
            "slot": slot,
            "temperature": day["temperatures"][slot],
            "cloud_cover": day["cloud_cover"][slot],
            "demand_kw": day["demand_kw"][slot],
            "supply_kw": day["supply_kw"][slot],
            "power_kw": {id_: values[slot] for id_, values in day["power_kw"].items()},
            "served": {id_: values[slot] for id_, values in day["served"].items()},
        }
        for slot in range(len(day["temperatures"]))
    ]


def load_day(db: Session, run: SimulationRun) -> dict:
    """保存した1日分を、画面で使う形にまとめる。"""
    slots = db.scalars(
        select(RunSlot).where(RunSlot.run_id == run.id).order_by(RunSlot.slot)
    ).all()
    rows = db.execute(
        select(Measurement.building_id, Measurement.power_kw, Measurement.served)
        .where(Measurement.run_id == run.id)
        .order_by(Measurement.building_id, Measurement.slot)
    ).all()

    power: dict[int, list[float]] = {}
    served: dict[int, list[bool]] = {}
    for building_id, value, is_served in rows:
        power.setdefault(building_id, []).append(value)
        served.setdefault(building_id, []).append(is_served)

    # 色分けの基準。消費側は基準ピーク、供給側は1日の最大供給量(施策による増設を含む)
    peak_kw = {
        b.id: max(power[b.id]) if b.kind_code in SUPPLY_KINDS else PEAK_KW[b.kind_code]
        for b in db.scalars(select(Building))
    }

    return {
        "temperatures": [s.temperature for s in slots],
        "cloud_cover": [s.cloud_cover for s in slots],
        "demand_kw": [s.demand_kw for s in slots],
        "supply_kw": [s.supply_kw for s in slots],
        "power_kw": power,
        "served": served,
        "peak_kw": peak_kw,
    }
