"""1日分のシミュレーション。DBやAPIに依存しない。"""
from dataclasses import dataclass

from profiles import CUT_ORDER, SUPPLY_KINDS
from scenarios import GRID_CO2_KG, GRID_PRICE_YEN, SOLAR_CLOUD_LOSS, Measure, Scenario
from simulation import cloud_cover, power_kw, solar_kw, temperature

SLOTS_PER_DAY = 96
SLOT_HOURS = 0.25  # 1 slot = 15分


@dataclass(frozen=True)
class BuildingSpec:
    id: int
    kind_code: str
    capacity_kw: float | None = None


@dataclass
class Summary:
    demand_kwh: float  # 総需要
    peak_demand_kw: float  # 最大需要
    shortage_kwh: float  # 供給できなかった量
    shortage_slots: int  # 不足した15分の数
    blackout_building_slots: int  # 停電した建物の、のべ数(棟 × 15分)
    cost_yen: float
    co2_kg: float


@dataclass
class DayResult:
    temperatures: list[float]
    cloud_cover: list[float]
    demand_kw: list[float]
    supply_kw: list[float]
    power_kw: dict[int, list[float]]
    served: dict[int, list[bool]]  # False なら、その時刻は停電
    summary: Summary


def consumer_power(
    b: BuildingSpec, hour: float, temp: float, measures: list[Measure]
) -> float:
    """施策を反映した、消費側の建物の電力(kW)。"""
    cool_from, heat_below, rate = 24.0, 18.0, 1.0
    for m in measures:
        if b.kind_code in m.comfort_kinds:
            cool_from += m.comfort_shift
            heat_below -= m.comfort_shift
        start, end = m.peak_hours
        if b.kind_code in m.peak_kinds and start <= hour < end:
            rate *= m.peak_rate
    return rate * power_kw(
        b.kind_code, b.id, hour, temp, cool_from=cool_from, heat_below=heat_below
    )


def choose_blackouts(
    consumers: list[tuple[BuildingSpec, float]], shortage_kw: float
) -> set[int]:
    """不足分を賄えるまで、優先度の低い建物から丸ごと停電させる。停電する建物のidを返す。"""
    if shortage_kw <= 0:
        return set()
    rank = {kind: i for i, kind in enumerate(CUT_ORDER)}
    candidates = sorted(
        (c for c in consumers if c[0].kind_code in rank),
        key=lambda c: (rank[c[0].kind_code], -c[0].id),
    )
    cut: set[int] = set()
    covered = 0.0
    for b, value in candidates:
        if covered >= shortage_kw:
            break
        cut.add(b.id)
        covered += value
    return cut


def simulate_day(
    buildings: list[BuildingSpec], scenario: Scenario, measures: list[Measure]
) -> DayResult:
    cooling = sum(m.cooling_by for m in measures)
    solar_add = sum(m.solar_add_kw for m in measures)

    temperatures, clouds, demand, supply = [], [], [], []
    power: dict[int, list[float]] = {b.id: [] for b in buildings}
    served: dict[int, list[bool]] = {b.id: [] for b in buildings}
    grid_kwh = shortage_kwh = 0.0
    shortage_slots = blackout_slots = 0

    for slot in range(SLOTS_PER_DAY):
        hour = slot * SLOT_HOURS
        temp = temperature(hour, scenario.t_min, scenario.t_max)
        if temp > 24:  # 緑化は暑いときだけ効く。24℃より下には冷やさない
            temp = max(24.0, temp - cooling)

        cover = cloud_cover(hour, scenario.cloud_base, scenario.cloud_swing)
        total_demand = total_solar = total_grid = 0.0
        consumers: list[tuple[BuildingSpec, float]] = []
        for b in buildings:
            if b.kind_code == "solar":
                value = solar_kw(hour, b.capacity_kw + solar_add) * (1 - SOLAR_CLOUD_LOSS * cover)
                total_solar += value
            elif b.kind_code == "substation":
                value = b.capacity_kw
                if scenario.substation_limit:
                    start, end, ratio = scenario.substation_limit
                    if start <= hour < end:
                        value *= ratio
                total_grid += value
            else:
                value = consumer_power(b, hour, temp, measures)
            if b.kind_code not in SUPPLY_KINDS:
                total_demand += value
                consumers.append((b, value))
            power[b.id].append(value)

        # 太陽光を優先して使い、足りない分を変電所から受ける
        used_grid = min(max(0.0, total_demand - total_solar), total_grid)
        shortage = max(0.0, total_demand - total_solar - total_grid)
        grid_kwh += used_grid * SLOT_HOURS
        shortage_kwh += shortage * SLOT_HOURS
        shortage_slots += shortage > 0

        cut = choose_blackouts(consumers, shortage)
        blackout_slots += len(cut)
        for b in buildings:
            served[b.id].append(b.id not in cut)

        temperatures.append(temp)
        clouds.append(cover)
        demand.append(total_demand)
        supply.append(total_solar + total_grid)

    summary = Summary(
        demand_kwh=sum(demand) * SLOT_HOURS,
        peak_demand_kw=max(demand),
        shortage_kwh=shortage_kwh,
        shortage_slots=shortage_slots,
        blackout_building_slots=blackout_slots,
        cost_yen=grid_kwh * GRID_PRICE_YEN,
        co2_kg=grid_kwh * GRID_CO2_KG,
    )
    return DayResult(temperatures, clouds, demand, supply, power, served, summary)
