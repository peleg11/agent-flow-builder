from typing import Annotated

from fastapi import Depends
from fastapi.testclient import TestClient
from sqlalchemy import func, select, table
from sqlalchemy.ext.asyncio import AsyncSession

from agent_flow_api.database import get_session
from agent_flow_api.main import create_app
from agent_flow_api.settings import Settings


def test_a_route_can_query_the_migrated_database(database_url: str) -> None:
    app = create_app(Settings(_env_file=None, database_url=database_url))

    # A route that exists only in this test, so the check goes through the same lifespan and
    # dependency a real route would, without adding an endpoint to the API.
    @app.get("/applied-migrations")
    async def applied_migrations(session: Annotated[AsyncSession, Depends(get_session)]) -> int:
        result = await session.execute(select(func.count()).select_from(table("alembic_version")))
        return result.scalar_one()

    with TestClient(app) as client:  # `with` runs the lifespan, which creates the engine.
        response = client.get("/applied-migrations")

    assert response.status_code == 200
    assert response.json() == 1
