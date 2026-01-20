from datetime import datetime

from pydantic import BaseModel, ConfigDict

from pilot.models import RequestStatus


class PortCreate(BaseModel):
    name: str
    country: str
    unlocode: str | None = None


class PortResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    country: str
    unlocode: str | None = None


class PilotServiceRequestCreate(BaseModel):
    port_id: int
    port_name: str
    requested_datetime: datetime
    vessel_name: str
    vessel_imo: str | None = None
    contact_email: str


class PilotServiceRequestUpdate(BaseModel):
    status: RequestStatus | None = None
    requested_datetime: datetime | None = None
    contact_email: str | None = None


class PilotServiceRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    port_id: int
    port_name: str
    requested_datetime: datetime
    vessel_name: str
    vessel_imo: str | None = None
    contact_email: str
    status: RequestStatus
    created_at: datetime
    updated_at: datetime
