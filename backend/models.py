from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class BuildingKind(Base):
    __tablename__ = "building_kinds"

    code: Mapped[str] = mapped_column(String(20), primary_key=True)
    label: Mapped[str] = mapped_column(String(50))
    color: Mapped[str] = mapped_column(String(7))


class Building(Base):
    __tablename__ = "buildings"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    kind_code: Mapped[str] = mapped_column(ForeignKey("building_kinds.code"))
    x: Mapped[float]
    z: Mapped[float]
    height: Mapped[float]
    capacity_kw: Mapped[float | None]
    kind: Mapped["BuildingKind"] = relationship()

class Measurement(Base):
    __tablename__ = "measurements"

    scenario_code: Mapped[str] = mapped_column(String(20), primary_key=True)
    building_id: Mapped[int] = mapped_column(ForeignKey("buildings.id"), primary_key=True)
    slot: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    power_kw: Mapped[float]


class Weather(Base):
    __tablename__ = "weather"

    scenario_code: Mapped[str] = mapped_column(String(20), primary_key=True)
    slot: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    temperature: Mapped[float]

