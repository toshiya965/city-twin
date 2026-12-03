"""擬似センサーの値を生成する計算(DBやAPIに依存しない、純粋な関数だけを置く)"""
from math import cos, pi, sin
from random import Random

from profiles import LOAD_PROFILES, PEAK_KW, TEMP_SENSITIVITY

def interpolate(points: list[tuple[float, float]], hour: float) -> float:
    """(時刻, 値) の点を直線でつなぎ、指定した時刻の値を返す。

    points は時刻の小さい順に並んでいて、hour は最初と最後の時刻の範囲内とする。
    """
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        if x0 <= hour <= x1:
            ratio = (hour - x0) / (x1 - x0)
            return y0 + (y1 - y0) * ratio
    raise ValueError(f"範囲外の時刻です: {hour}")
def temperature(hour:float, t_min: float = 18.0, t_max: float = 26.0) -> float:
    """時刻から気温（℃）を返す。5時に最低、14時に最高になる。"""
    if 5 <= hour <=14:
        progress = (hour - 5) /9
        weight = (1 - cos(pi * progress)) /2
    else:
        progress = ((hour - 14) % 24) /15
        weight = (1 + cos(pi * progress)) /2
    return t_min + (t_max - t_min) * weight
def temperature_factor(
    kind: str, temp: float, cool_from: float = 24.0, heat_below: float = 18.0
) -> float:
    """気温による電力の増加率を返す(1.0なら増減なし)。"""
    cooling, heating = TEMP_SENSITIVITY[kind]
    return 1 + max(0, temp - cool_from) * cooling + max(0, heat_below - temp) * heating

def power_kw(
    kind: str,
    building_id: int,
    hour: float,
    temp: float,
    seed: int = 1,
    cool_from: float = 24.0,
    heat_below: float = 18.0,
) -> float:
    """建物の消費電力(kw)を返す。同じ引数なら、必ず同じ値になる"""
    base = PEAK_KW[kind] * interpolate(LOAD_PROFILES[kind],hour)
    rng = Random(f"{seed}:{building_id}:{float(hour)}")
    noise = 1 + rng.uniform(-0.05,0.05)
    return base * temperature_factor(kind, temp, cool_from, heat_below) * noise

def solar_kw(hour:float, peak_kw:float) -> float:
    """太陽光の発電量(kw)を返す。6時から18時まで発電し、正午が最大"""
    if 6 <= hour <= 18:
        return peak_kw * sin(pi*(hour - 6) /12)
    return 0.0


def cloud_cover(hour: float, base: float, swing: float) -> float:
    """雲量(0=快晴 〜 1=空一面の雲)を返す。基本の量のまわりを、ゆっくり揺れる(揺れ方は仮定)。"""
    wave = (sin(hour * 0.7) + sin(hour * 1.9 + 1.3)) / 2  # -1 〜 1
    return min(1.0, max(0.0, base + swing * wave))
