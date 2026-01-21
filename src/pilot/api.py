from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from pilot.auth import AuthenticatedUser, CurrentUser
from pilot.database import get_db, init_db
from pilot.models import Port, PilotServiceRequest, RequestStatus
from pilot.schemas import (
    PortCreate,
    PortResponse,
    PilotServiceRequestCreate,
    PilotServiceRequestUpdate,
    PilotServiceRequestResponse,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Pilot Service API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/me")
def get_current_user_info(user: AuthenticatedUser) -> CurrentUser:
    return user


# Port endpoints


@app.get("/ports", response_model=list[PortResponse])
def list_ports(
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> list[Port]:
    return db.query(Port).all()


@app.post("/ports", response_model=PortResponse, status_code=201)
def create_port(
    port: PortCreate,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> Port:
    db_port = Port(**port.model_dump())
    db.add(db_port)
    db.commit()
    db.refresh(db_port)
    return db_port


@app.get("/ports/{port_id}", response_model=PortResponse)
def get_port(
    port_id: int,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> Port:
    db_port = db.query(Port).filter(Port.id == port_id).first()
    if db_port is None:
        raise HTTPException(status_code=404, detail="Port not found")
    return db_port


@app.delete("/ports/{port_id}", status_code=204)
def delete_port(
    port_id: int,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    db_port = db.query(Port).filter(Port.id == port_id).first()
    if db_port is None:
        raise HTTPException(status_code=404, detail="Port not found")
    db.delete(db_port)
    db.commit()


# Pilot Service Request endpoints


@app.get("/requests", response_model=list[PilotServiceRequestResponse])
def list_requests(
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
    status: Annotated[RequestStatus | None, Query()] = None,
    port_id: Annotated[int | None, Query()] = None,
) -> list[PilotServiceRequest]:
    query = db.query(PilotServiceRequest)
    if status is not None:
        query = query.filter(PilotServiceRequest.status == status)
    if port_id is not None:
        query = query.filter(PilotServiceRequest.port_id == port_id)
    return query.all()


@app.post("/requests", response_model=PilotServiceRequestResponse, status_code=201)
def create_request(
    request: PilotServiceRequestCreate,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> PilotServiceRequest:
    db_request = PilotServiceRequest(**request.model_dump())
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request


@app.get("/requests/{request_id}", response_model=PilotServiceRequestResponse)
def get_request(
    request_id: str,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> PilotServiceRequest:
    db_request = db.query(PilotServiceRequest).filter(
        PilotServiceRequest.id == request_id
    ).first()
    if db_request is None:
        raise HTTPException(status_code=404, detail="Request not found")
    return db_request


@app.patch("/requests/{request_id}", response_model=PilotServiceRequestResponse)
def update_request(
    request_id: str,
    request: PilotServiceRequestUpdate,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> PilotServiceRequest:
    db_request = db.query(PilotServiceRequest).filter(
        PilotServiceRequest.id == request_id
    ).first()
    if db_request is None:
        raise HTTPException(status_code=404, detail="Request not found")

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_request, field, value)

    db.commit()
    db.refresh(db_request)
    return db_request


@app.delete("/requests/{request_id}", status_code=204)
def delete_request(
    request_id: str,
    user: AuthenticatedUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    db_request = db.query(PilotServiceRequest).filter(
        PilotServiceRequest.id == request_id
    ).first()
    if db_request is None:
        raise HTTPException(status_code=404, detail="Request not found")

    db.delete(db_request)
    db.commit()
