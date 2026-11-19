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