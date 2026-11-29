"""Service configuration, read from environment variables. See .env.example."""

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Every field has a default so the app can be built at import time with no env set,
    # which is what `fastapi dev` and the tests do.
    model_config = SettingsConfigDict(env_prefix="AGENT_FLOW_API_", env_file=".env")

    # FastAPI's debug mode: tracebacks in error responses. Never enable in production.
    debug: bool = False

    # SQLAlchemy URL. The postgresql+psycopg scheme picks the psycopg 3 driver (ADR-0002); the
    # pattern rejects any other scheme at startup instead of at the first query.
    # The default matches the docker-compose.yml database, which holds no real data.
    database_url: str = Field(
        default="postgresql+psycopg://agent_flow:agent_flow@localhost:5432/agent_flow",
        pattern=r"^postgresql\+psycopg://",
    )
