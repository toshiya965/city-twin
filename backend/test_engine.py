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

# 停電
kinds = {b.id: b.kind_code for b in CITY}
check_true("通常日は停電しない", normal.summary.blackout_building_slots == 0)
check_true("不足すれば停電する", heat.summary.blackout_building_slots > 0)
check_true("不足がなくなれば停電もなくなる", run("heatwave", *affordable).summary.blackout_building_slots == 0)
check_true("発電設備と公園は停電しない", all(all(heat.served[i]) for i, k in kinds.items() if k in ("solar", "substation", "park")))

outage = run("outage")
cuts = [(i, s) for i, k in kinds.items() for s, ok in enumerate(outage.served[i]) if not ok]
check_true("停電した合計は不足量以上", all(
    sum(outage.power_kw[i][s] for i, slot in cuts if slot == s)
    >= max(0, outage.demand_kw[s] - outage.supply_kw[s])
    for s in range(96)
))
order = ["house", "shop", "office", "school", "hospital"]  # 先に切る順


def cut_in_priority_order(result):
    """どの時刻でも、ある種類の建物を切ったなら、それより先に切る種類は全部切っている"""
    for s in range(96):
        for j, kind in enumerate(order):
            if any(not result.served[i][s] for i, k in kinds.items() if k == kind):
                earlier = order[:j]
                if not all(not result.served[i][s] for i, k in kinds.items() if k in earlier):
                    return False
    return True


check_true("優先度の低い建物から順に切る(送電トラブル)", cut_in_priority_order(outage))
check_true("優先度の低い建物から順に切る(猛暑日)", cut_in_priority_order(heat))
check_true("最初に切るのは住宅", all(
    not outage.served[i][s] for i, k in kinds.items() if k == "house" for _, s in cuts[:1]
))

# 天気(雲量)
from dataclasses import replace

from simulation import cloud_cover, solar_kw

clear_normal = simulate_day(CITY, replace(SCENARIOS["normal"], cloud_base=0.0, cloud_swing=0.0), [])
cold = run("coldwave")
check_true("雲量は0〜1", all(0 <= c <= 1 for r in (normal, heat, cold) for c in r.cloud_cover))
check_true("猛暑日は快晴", all(c == 0 for c in heat.cloud_cover))
check_true("寒波は曇り", sum(cold.cloud_cover) / 96 > 0.5)
check_true("雲量は時間で揺れる", len(set(round(c, 3) for c in normal.cloud_cover)) > 10)
check_true("猛暑日の結果は、雲の追加前と同じ", round(heat.summary.shortage_kwh) == 2312)
check_true("曇りの日は、同じ時刻の供給が減る", normal.supply_kw[48] < clear_normal.supply_kw[48])
check_true("雲は需要を変えない", normal.demand_kw == clear_normal.demand_kw)
check_true("夜の供給は雲に関係しない", normal.supply_kw[88] == clear_normal.supply_kw[88])
check_true("雲量1で発電が2割になる", abs(solar_kw(12, 400) * 0.2 - 80) < 1e-9)
check_true("雲量の関数は同じ引数で同じ値", cloud_cover(10.5, 0.3, 0.2) == cloud_cover(10.5, 0.3, 0.2))

print("すべて成功")
