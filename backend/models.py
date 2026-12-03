from datetime import datetime

from sqlalchemy import Boolean, ForeignKey, String, UniqueConstraint, func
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


class SimulationRun(Base):
    """シミュレーション1回分の条件と、結果のまとめ"""

    __tablename__ = "simulation_runs"
    # 同じ条件の結果は毎回同じなので、1件だけ保存する
    __table_args__ = (UniqueConstraint("scenario_code", "measure_key"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    scenario_code: Mapped[str] = mapped_column(String(20))
    measure_key: Mapped[str] = mapped_column(String(100))  # 例 "greening,peakcut"。施策なしは ""
    investment_man_yen: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

    demand_kwh: Mapped[float]
    peak_demand_kw: Mapped[float]
    shortage_kwh: Mapped[float]
    shortage_slots: Mapped[int]
    blackout_building_slots: Mapped[int]
    cost_yen: Mapped[float]
    co2_kg: Mapped[float]

    @property
    def measure_codes(self) -> list[str]:
        return self.measure_key.split(",") if self.measure_key else []


class RunSlot(Base):
    """街全体の15分ごとの値"""

    __tablename__ = "run_slots"

    run_id: Mapped[int] = mapped_column(
        ForeignKey("simulation_runs.id", ondelete="CASCADE"), primary_key=True
    )
    slot: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    temperature: Mapped[float]
    cloud_cover: Mapped[float]
    demand_kw: Mapped[float]
    supply_kw: Mapped[float]


class Measurement(Base):
    """建物ごとの15分ごとの電力"""

    __tablename__ = "measurements"

    run_id: Mapped[int] = mapped_column(
        ForeignKey("simulation_runs.id", ondelete="CASCADE"), primary_key=True
    )
    building_id: Mapped[int] = mapped_column(ForeignKey("buildings.id"), primary_key=True)
    slot: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    power_kw: Mapped[float]
    served: Mapped[bool] = mapped_column(Boolean, default=True)  # False なら停電
