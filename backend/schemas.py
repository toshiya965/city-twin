from pydantic import BaseModel, ConfigDict

class BuildingKindOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code:str
    label:str
    color:str

class BuildingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:int
    name:str
    kind_code:str
    x:float
    z:float
    height:float
    kind:BuildingKindOut

class DayOut(BaseModel):
    scenario_code: str
    temperatures: list[float]
    demand_kw: list[float]
    supply_kw: list[float]
    power_kw: dict[int, list[float]]
    peak_kw: dict[int, float]  # 色分けの基準。消費側は基準ピーク、供給側は能力