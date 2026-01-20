import os


class DatabaseConfig:
    HOST: str = os.getenv("DB_HOST", "localhost")
    PORT: int = int(os.getenv("DB_PORT", "5432"))
    USER: str = os.getenv("DB_USER", "pilot")
    PASSWORD: str = os.getenv("DB_PASSWORD", "pilot_secret")
    DATABASE: str = os.getenv("DB_NAME", "pilot_db")

    @classmethod
    def get_url(cls) -> str:
        return (
            f"postgresql+psycopg://{cls.USER}:{cls.PASSWORD}"
            f"@{cls.HOST}:{cls.PORT}/{cls.DATABASE}"
        )
