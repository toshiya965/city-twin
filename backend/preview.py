# 生成ルールの確認用: 1日分の街全体の需要を、通常日と猛暑日で表示する(DB不要)

from profiles import PEAK_KW
from seed_data import BUILDINGS
from simulation import power_kw, temperature

consumers = [b for b in BUILDINGS if b["kind_code"] in PEAK_KW]


def demand(hour: float, t_min: float, t_max: float) -> float:
    temp = temperature(hour, t_min, t_max)
    return sum(power_kw(b["kind_code"], b["id"], hour, temp) for b in consumers)


print("時刻 | 通常日(kW) | 猛暑日(kW)")
for hour in range(0, 24):
    print(f"{hour:>4} | {demand(hour, 18, 26):>10.0f} | {demand(hour, 28, 36):>10.0f}")

slots = [i / 4 for i in range(96)]  # 15分刻み
print()
print(f"最大需要 通常日: {max(demand(h, 18, 26) for h in slots):.0f} kW")
print(f"最大需要 猛暑日: {max(demand(h, 28, 36) for h in slots):.0f} kW")
