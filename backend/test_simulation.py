from math import isclose

from profiles import LOAD_PROFILES
from simulation import interpolate, power_kw, solar_kw, temperature, temperature_factor

POINTS = [(0, 0.0), (10, 1.0), (24, 0.3)]


def check(label, actual, expected):
    assert actual is not None and isclose(actual, expected, abs_tol=1e-9), (
        f"NG {label}: 期待 {expected} / 実際 {actual}"
    )
    print(f"OK {label}")


def check_true(label, condition):
    assert condition, f"NG {label}"
    print(f"OK {label}")


# 線形補間
check("最初の点", interpolate(POINTS, 0), 0.0)
check("途中の点ちょうど", interpolate(POINTS, 10), 1.0)
check("最後の点", interpolate(POINTS, 24), 0.3)
check("上り坂の中間", interpolate(POINTS, 5), 0.5)
check("上り坂の4分の1", interpolate(POINTS, 2.5), 0.25)
check("下り坂の中間", interpolate(POINTS, 17), 0.65)
check("住宅の6時", interpolate(LOAD_PROFILES["house"], 6), 0.475)

# 気温
check("5時が最低気温", temperature(5), 18.0)
check("14時が最高気温", temperature(14), 26.0)
check("中間の時刻", temperature(9.5), 22.0)
check("0時", temperature(0), 20.0)
check("最低・最高を変更", temperature(14, 28, 36), 36.0)

# 気温の補正
check("快適な気温は補正なし", temperature_factor("office", 21), 1.0)
check("暑いと冷房で増える", temperature_factor("office", 28), 1.2)
check("寒いと暖房で増える", temperature_factor("office", 15), 1.12)
check("公園は影響なし", temperature_factor("park", 35), 1.0)

# 消費電力(オフィス12時の基準は 200 * 0.8 = 160kW)
value = power_kw("office", 13, 12, 21)
check_true("ゆらぎは±5%以内", 152 <= value <= 168)
check("同じ条件なら同じ値", power_kw("office", 13, 12, 21), value)
check_true("シードが違えば別の値", power_kw("office", 13, 12, 21, seed=2) != value)
check_true("建物が違えば別の値", power_kw("office", 14, 12, 21) != value)
check("時刻が12でも12.0でも同じ値", power_kw("office", 13, 12.0, 21), value)

# 太陽光
check("夜は発電しない", solar_kw(3, 300), 0.0)
check("日の出", solar_kw(6, 300), 0.0)
check("正午が最大", solar_kw(12, 300), 300.0)
check("日の入り", solar_kw(18, 300), 0.0)

print("すべて成功")
