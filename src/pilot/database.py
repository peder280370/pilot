from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from pilot.config import DatabaseConfig

engine = create_engine(DatabaseConfig.get_url(), echo=False)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


def get_session() -> Session:
    return SessionLocal()


def init_db() -> None:
    from pilot.models import Base
    Base.metadata.create_all(bind=engine)
