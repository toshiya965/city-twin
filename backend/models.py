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

    kind: Mapped["BuildingKind"] = relationship()
