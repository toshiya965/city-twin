from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BuildingKindOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    label: str
    color: str


class BuildingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    kind_code: str
    x: float
    z: float
    height: float
    kind: BuildingKindOut


class ScenarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    label: str


class MeasureOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    label: str
    description: str
    cost_man_yen: int


class CatalogOut(BaseModel):
    """画面で選べる条件の一覧"""

    scenarios: list[ScenarioOut]
    measures: list[MeasureOut]
    budget_man_yen: int


class RunIn(BaseModel):
    scenario_code: str = Field(max_length=20)
    measure_codes: list[str] = Field(default_factory=list, max_length=10)


class RunOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    scenario_code: str
    measure_codes: list[str]
    investment_man_yen: int
    created_at: datetime
    demand_kwh: float
    peak_demand_kw: float
    shortage_kwh: float
    shortage_slots: int
    blackout_building_slots: int
    cost_yen: float
    co2_kg: float


class RunDetailOut(RunOut):
    # 以下の配列は、番号が slot(15分刻みの 0〜95)
    temperatures: list[float]
    cloud_cover: list[float]  # 雲量(0=快晴 〜 1=空一面の雲)
    demand_kw: list[float]
    supply_kw: list[float]
    power_kw: dict[int, list[float]]
    served: dict[int, list[bool]]  # False なら停電
    peak_kw: dict[int, float]  # 色分けの基準
