import enum
import uuid
from datetime import datetime, UTC

from sqlalchemy import String, DateTime, Enum, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def utcnow() -> datetime:
    return datetime.now(UTC)


class Base(DeclarativeBase):
    pass


class RequestStatus(enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Port(Base):
    __tablename__ = "ports"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    country: Mapped[str] = mapped_column(String(255), nullable=False)
    unlocode: Mapped[str | None] = mapped_column(String(10), nullable=True)

    service_requests: Mapped[list["PilotServiceRequest"]] = relationship(
        back_populates="port"
    )

    def __repr__(self) -> str:
        return f"<Port(id={self.id}, name={self.name}, country={self.country})>"


class PilotServiceRequest(Base):
    __tablename__ = "pilot_service_requests"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    port_id: Mapped[int] = mapped_column(ForeignKey("ports.id"), nullable=False)
    port_name: Mapped[str] = mapped_column(String(255), nullable=False)
    requested_datetime: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    vessel_name: Mapped[str] = mapped_column(String(255), nullable=False)
    vessel_imo: Mapped[str | None] = mapped_column(String(20), nullable=True)
    contact_email: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[RequestStatus] = mapped_column(
        Enum(RequestStatus), insert_default=RequestStatus.PENDING, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=utcnow, onupdate=utcnow, nullable=False
    )

    port: Mapped[Port] = relationship(back_populates="service_requests")

    def __init__(self, **kwargs):
        if "status" not in kwargs:
            kwargs["status"] = RequestStatus.PENDING
        super().__init__(**kwargs)

    def __repr__(self) -> str:
        return (
            f"<PilotServiceRequest(id={self.id}, vessel={self.vessel_name}, "
            f"port={self.port_name}, status={self.status.value})>"
        )
