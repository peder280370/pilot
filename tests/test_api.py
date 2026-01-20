from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from pilot.api import app
from pilot.database import get_db
from pilot.models import Base, RequestStatus


@pytest.fixture
def db_session():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client
    app.dependency_overrides.clear()


class TestPortEndpoints:
    def test_list_ports_empty(self, client):
        response = client.get("/ports")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_port(self, client):
        port_data = {
            "name": "Rotterdam",
            "country": "Netherlands",
            "unlocode": "NLRTM",
        }
        response = client.post("/ports", json=port_data)
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Rotterdam"
        assert data["country"] == "Netherlands"
        assert data["unlocode"] == "NLRTM"
        assert "id" in data

    def test_create_port_without_unlocode(self, client):
        port_data = {
            "name": "Small Harbor",
            "country": "Norway",
        }
        response = client.post("/ports", json=port_data)
        assert response.status_code == 201
        data = response.json()
        assert data["unlocode"] is None

    def test_list_ports_with_data(self, client):
        client.post("/ports", json={"name": "Rotterdam", "country": "Netherlands"})
        client.post("/ports", json={"name": "Hamburg", "country": "Germany"})

        response = client.get("/ports")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2


class TestPilotServiceRequestEndpoints:
    @pytest.fixture
    def port_id(self, client):
        response = client.post(
            "/ports",
            json={"name": "Rotterdam", "country": "Netherlands"},
        )
        return response.json()["id"]

    def test_list_requests_empty(self, client):
        response = client.get("/requests")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_request(self, client, port_id):
        request_data = {
            "port_id": port_id,
            "port_name": "Rotterdam",
            "requested_datetime": "2025-06-15T10:00:00",
            "vessel_name": "MV Test Vessel",
            "vessel_imo": "IMO1234567",
            "contact_email": "captain@example.com",
        }
        response = client.post("/requests", json=request_data)
        assert response.status_code == 201
        data = response.json()
        assert data["vessel_name"] == "MV Test Vessel"
        assert data["port_name"] == "Rotterdam"
        assert data["status"] == "pending"
        assert "id" in data
        assert "created_at" in data
        assert "updated_at" in data

    def test_create_request_without_imo(self, client, port_id):
        request_data = {
            "port_id": port_id,
            "port_name": "Rotterdam",
            "requested_datetime": "2025-06-15T10:00:00",
            "vessel_name": "MV Test Vessel",
            "contact_email": "captain@example.com",
        }
        response = client.post("/requests", json=request_data)
        assert response.status_code == 201
        data = response.json()
        assert data["vessel_imo"] is None

    def test_get_request(self, client, port_id):
        create_response = client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "MV Test Vessel",
                "contact_email": "captain@example.com",
            },
        )
        request_id = create_response.json()["id"]

        response = client.get(f"/requests/{request_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == request_id
        assert data["vessel_name"] == "MV Test Vessel"

    def test_get_request_not_found(self, client):
        response = client.get("/requests/nonexistent-id")
        assert response.status_code == 404
        assert response.json()["detail"] == "Request not found"

    def test_update_request_status(self, client, port_id):
        create_response = client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "MV Test Vessel",
                "contact_email": "captain@example.com",
            },
        )
        request_id = create_response.json()["id"]

        response = client.patch(
            f"/requests/{request_id}",
            json={"status": "confirmed"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "confirmed"

    def test_update_request_email(self, client, port_id):
        create_response = client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "MV Test Vessel",
                "contact_email": "old@example.com",
            },
        )
        request_id = create_response.json()["id"]

        response = client.patch(
            f"/requests/{request_id}",
            json={"contact_email": "new@example.com"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["contact_email"] == "new@example.com"

    def test_update_request_not_found(self, client):
        response = client.patch(
            "/requests/nonexistent-id",
            json={"status": "confirmed"},
        )
        assert response.status_code == 404

    def test_delete_request(self, client, port_id):
        create_response = client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "MV Test Vessel",
                "contact_email": "captain@example.com",
            },
        )
        request_id = create_response.json()["id"]

        response = client.delete(f"/requests/{request_id}")
        assert response.status_code == 204

        get_response = client.get(f"/requests/{request_id}")
        assert get_response.status_code == 404

    def test_delete_request_not_found(self, client):
        response = client.delete("/requests/nonexistent-id")
        assert response.status_code == 404

    def test_filter_requests_by_status(self, client, port_id):
        client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "Vessel 1",
                "contact_email": "captain@example.com",
            },
        )
        create_response = client.post(
            "/requests",
            json={
                "port_id": port_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-16T10:00:00",
                "vessel_name": "Vessel 2",
                "contact_email": "captain@example.com",
            },
        )
        request_id = create_response.json()["id"]
        client.patch(f"/requests/{request_id}", json={"status": "confirmed"})

        response = client.get("/requests?status=confirmed")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["vessel_name"] == "Vessel 2"

    def test_filter_requests_by_port_id(self, client):
        port1_response = client.post(
            "/ports",
            json={"name": "Rotterdam", "country": "Netherlands"},
        )
        port1_id = port1_response.json()["id"]

        port2_response = client.post(
            "/ports",
            json={"name": "Hamburg", "country": "Germany"},
        )
        port2_id = port2_response.json()["id"]

        client.post(
            "/requests",
            json={
                "port_id": port1_id,
                "port_name": "Rotterdam",
                "requested_datetime": "2025-06-15T10:00:00",
                "vessel_name": "Vessel Rotterdam",
                "contact_email": "captain@example.com",
            },
        )
        client.post(
            "/requests",
            json={
                "port_id": port2_id,
                "port_name": "Hamburg",
                "requested_datetime": "2025-06-16T10:00:00",
                "vessel_name": "Vessel Hamburg",
                "contact_email": "captain@example.com",
            },
        )

        response = client.get(f"/requests?port_id={port1_id}")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["vessel_name"] == "Vessel Rotterdam"
