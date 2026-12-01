# 確認用: シナリオと施策の組み合わせの結果を一覧表示する(DB不要)

from engine import BuildingSpec, simulate_day
from scenarios import MEASURES, SCENARIOS
from seed_data import BUILDINGS

city = [BuildingSpec(b["id"], b["kind_code"], b.get("capacity_kw")) for b in BUILDINGS]
patterns = [[], *[[code] for code in MEASURES], list(MEASURES)]

for scenario in SCENARIOS.values():
    print(f"\n== {scenario.label}")
    print(f"{'施策':<10} {'需要kWh':>8} {'最大kW':>7} {'不足kWh':>8} {'不足時間':>6} {'費用万円':>7} {'CO2 t':>6}")
    for codes in patterns:
        s = simulate_day(city, scenario, [MEASURES[c] for c in codes]).summary
        name = "なし" if not codes else "すべて" if len(codes) > 1 else codes[0]
        print(
            f"{name:<10} {s.demand_kwh:>10.0f} {s.peak_demand_kw:>8.0f} {s.shortage_kwh:>9.0f}"
            f" {s.shortage_slots / 4:>8.2f}h {s.cost_yen / 10000:>8.1f} {s.co2_kg / 1000:>6.2f}"
        )
