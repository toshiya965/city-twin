from engine import BuildingSpec, simulate_day
from scenarios import BUDGET_MAN_YEN, MEASURES, SCENARIOS, total_cost
from seed_data import BUILDINGS

CITY = [BuildingSpec(b["id"], b["kind_code"], b.get("capacity_kw")) for b in BUILDINGS]


def run(scenario: str, *measures: str):
    return simulate_day(CITY, SCENARIOS[scenario], [MEASURES[m] for m in measures])


def check_true(label, condition):
    assert condition, f"NG {label}"
    print(f"OK {label}")


normal, heat = run("normal"), run("heatwave")

check_true("96点ある", len(normal.demand_kw) == 96 and len(normal.power_kw) == 23)
check_true("通常日の14時は以前と同じ需要", round(normal.demand_kw[56]) == 2281)
check_true("通常日は不足しない", normal.summary.shortage_slots == 0)
check_true("猛暑日は不足する", heat.summary.shortage_slots > 0)
check_true("寒波は不足する", run("coldwave").summary.shortage_slots > 0)
check_true("送電トラブルは不足する", run("outage").summary.shortage_slots > 0)
check_true("同じ条件なら同じ結果", run("heatwave").summary == heat.summary)

for code in MEASURES:
    result = run("heatwave", code)
    check_true(f"{code}: 不足が減る", result.summary.shortage_kwh < heat.summary.shortage_kwh)
    check_true(f"{code}: CO2が減る", result.summary.co2_kg < heat.summary.co2_kg)

solar = run("heatwave", "solar")
check_true("太陽光は需要を変えない", solar.demand_kw == heat.demand_kw)
check_true("太陽光は夜の供給を変えない", solar.supply_kw[88] == heat.supply_kw[88])
check_true("緑化は寒波に効かない", run("coldwave", "greening").summary == run("coldwave").summary)
check_true("施策の順番で結果が変わらない", run("heatwave", "solar", "peakcut").summary == run("heatwave", "peakcut", "solar").summary)

# 予算
affordable = ["greening", "setpoint", "peakcut"]
check_true("全施策は予算を超える", total_cost(list(MEASURES)) > BUDGET_MAN_YEN)
check_true("同じ施策は1回だけ数える", total_cost(["solar", "solar"]) == MEASURES["solar"].cost_man_yen)
check_true("予算内で猛暑日の不足を解消できる", total_cost(affordable) <= BUDGET_MAN_YEN and run("heatwave", *affordable).summary.shortage_kwh == 0)
solar_set = ["solar", "setpoint", "peakcut"]
check_true("太陽光の組み合わせも予算内", total_cost(solar_set) <= BUDGET_MAN_YEN)
check_true("送電トラブルは太陽光の組み合わせが有利", run("outage", *solar_set).summary.shortage_kwh < run("outage", *affordable).summary.shortage_kwh)

print("すべて成功")
