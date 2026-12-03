"""シナリオ(出来事)と施策(対策)の定義。数値はすべて仮定。

プログラムの分岐ではなくデータで定義し、1種類増やすときはここに足す。
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Scenario:
    code: str
    label: str
    t_min: float
    t_max: float
    # 変電所の制限: (開始時刻, 終了時刻, 能力の割合)。None なら制限なし
    substation_limit: tuple[float, float, float] | None = None
    # 天気。雲量(0〜1)の基本の量と、時間による揺れの幅
    cloud_base: float = 0.0
    cloud_swing: float = 0.0


@dataclass(frozen=True)
class Measure:
    code: str
    label: str
    description: str
    cost_man_yen: int  # 導入費用(万円)
    solar_add_kw: float = 0  # 太陽光の能力の追加
    cooling_by: float = 0  # 暑いときの気温を下げる幅(℃)
    comfort_shift: float = 0  # 冷房・暖房が効き始める温度をずらす幅(℃)
    comfort_kinds: tuple[str, ...] = ()  # 温度設定を変える建物の種類
    peak_hours: tuple[float, float] = (0, 0)  # 需要を抑える時間帯
    peak_rate: float = 1.0  # その時間帯の需要の割合
    peak_kinds: tuple[str, ...] = ()


SCENARIOS = {
    s.code: s
    for s in [
        Scenario("normal", "通常日", 18, 26, cloud_base=0.25, cloud_swing=0.15),
        Scenario("heatwave", "猛暑日", 28, 36),  # 快晴
        Scenario("coldwave", "寒波", -2, 7, cloud_base=0.7, cloud_swing=0.2),
        Scenario(
            "outage", "送電トラブル", 18, 26, substation_limit=(12, 20, 0.5),
            cloud_base=0.25, cloud_swing=0.15,
        ),
    ]
}

MEASURES = {
    m.code: m
    for m in [
        Measure("solar", "太陽光の増設", "太陽光の能力を600kW増やす", 5000, solar_add_kw=600),
        Measure("greening", "屋上緑化・公園の増設", "暑い時間の気温を1.5℃下げる", 3000, cooling_by=1.5),
        Measure(
            "setpoint",
            "空調の設定温度を緩和",
            "オフィス・商業・学校の冷暖房が効き始める温度を2℃緩める",
            1000,
            comfort_shift=2,
            comfort_kinds=("office", "shop", "school"),
        ),
        Measure(
            "peakcut",
            "ピークカット",
            "13〜20時の需要を、病院以外で10%抑える",
            2000,
            peak_hours=(13, 20),
            peak_rate=0.9,
            peak_kinds=("house", "office", "shop", "school"),
        ),
    ]
}

# 施策の導入に使える予算(万円)。すべての施策は選べない
BUDGET_MAN_YEN = 8000


def total_cost(measure_codes: list[str]) -> int:
    """選んだ施策の導入費用の合計(万円)。同じ施策は1回だけ数える。"""
    return sum(MEASURES[code].cost_man_yen for code in set(measure_codes))


# 雲量1(空一面の雲)のとき、太陽光の発電量が減る割合(仮定)
SOLAR_CLOUD_LOSS = 0.8

# 電力量料金(円/kWh)と CO2 排出係数(kg/kWh)。変電所から受けた電力にかかる
GRID_PRICE_YEN = 30
GRID_CO2_KG = 0.43
