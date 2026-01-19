import uuid
from datetime import datetime

import pytest

from pilot.models import Base, Port, PilotServiceRequest, RequestStatus


class TestPort:
    def test_create_port(self):
        port = Port(
            id=1,
            name="Rotterdam",
            country="Netherlands",
            unlocode="NLRTM",
        )
        assert port.name == "Rotterdam"
        assert port.country == "Netherlands"
        assert port.unlocode == "NLRTM"

    def test_port_without_unlocode(self):
        port = Port(
            id=2,
            name="Small Harbor",
            country="Norway",
        )
        assert port.unlocode is None

    def test_port_repr(self):
        port = Port(id=1, name="Rotterdam", country="Netherlands")
        assert "Rotterdam" in repr(port)
        assert "Netherlands" in repr(port)


class TestPilotServiceRequest:
    def test_create_request(self):
        request = PilotServiceRequest(
            id=str(uuid.uuid4()),
            port_id=1,
            port_name="Rotterdam",
            requested_datetime=datetime(2025, 6, 15, 10, 0),
            vessel_name="MV Test Vessel",
            vessel_imo="IMO1234567",
            contact_email="captain@example.com",
            status=RequestStatus.PENDING,
        )
        assert request.vessel_name == "MV Test Vessel"
        assert request.status == RequestStatus.PENDING

    def test_request_default_status(self):
        request = PilotServiceRequest(
            id=str(uuid.uuid4()),
            port_id=1,
            port_name="Rotterdam",
            requested_datetime=datetime(2025, 6, 15, 10, 0),
            vessel_name="MV Test Vessel",
            contact_email="captain@example.com",
        )
        assert request.status == RequestStatus.PENDING

    def test_request_without_imo(self):
        request = PilotServiceRequest(
            id=str(uuid.uuid4()),
            port_id=1,
            port_name="Rotterdam",
            requested_datetime=datetime(2025, 6, 15, 10, 0),
            vessel_name="MV Test Vessel",
            contact_email="captain@example.com",
        )
        assert request.vessel_imo is None

    def test_request_repr(self):
        request = PilotServiceRequest(
            id="test-uuid",
            port_id=1,
            port_name="Rotterdam",
            requested_datetime=datetime(2025, 6, 15, 10, 0),
            vessel_name="MV Test Vessel",
            contact_email="captain@example.com",
            status=RequestStatus.CONFIRMED,
        )
        repr_str = repr(request)
        assert "MV Test Vessel" in repr_str
        assert "Rotterdam" in repr_str
        assert "confirmed" in repr_str


class TestRequestStatus:
    def test_all_statuses_exist(self):
        assert RequestStatus.PENDING.value == "pending"
        assert RequestStatus.CONFIRMED.value == "confirmed"
        assert RequestStatus.COMPLETED.value == "completed"
        assert RequestStatus.CANCELLED.value == "cancelled"
