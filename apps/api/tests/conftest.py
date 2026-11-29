from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from testcontainers.community.postgres import PostgresContainer

# The one pinned Postgres major version (ADR-0002). Keep it in step with docker-compose.yml.
POSTGRES_IMAGE = "postgres:18-alpine"

ALEMBIC_INI = Path(__file__).parent.parent / "alembic.ini"


@pytest.fixture(scope="session")
def database_url() -> Iterator[str]:
    """A throwaway Postgres with every migration applied, shared by the whole test session."""
    # One container per session, not per test: starting one takes seconds (ADR-0002).
    with PostgresContainer(POSTGRES_IMAGE, driver="psycopg") as postgres:
        url = postgres.get_connection_url()
        alembic_config = Config(ALEMBIC_INI)
        alembic_config.set_main_option("sqlalchemy.url", url)
        command.upgrade(alembic_config, "head")
        yield url
