"""Builds the FastAPI app. `app` is the object `fastapi dev` serves."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from agent_flow_api import health
from agent_flow_api.database import database_lifespan
from agent_flow_api.settings import Settings


def create_app(settings: Settings) -> FastAPI:
    # Settings come in as a parameter so tests can build an app with any configuration.
    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
        async with database_lifespan(app, settings.database_url):
            yield

    app = FastAPI(title="agent-flow-builder API", debug=settings.debug, lifespan=lifespan)
    app.include_router(health.router)
    return app


app = create_app(Settings())
