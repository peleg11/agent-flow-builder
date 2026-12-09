"""Builds the FastAPI app. `app` is the object `fastapi dev` serves."""

from functools import partial

from fastapi import FastAPI

from agent_flow_api import health, workflow_routes
from agent_flow_api.database import database_lifespan
from agent_flow_api.settings import Settings


def create_app(settings: Settings) -> FastAPI:
    # Settings come in as a parameter so tests can build an app with any configuration.
    app = FastAPI(
        title="agent-flow-builder API",
        debug=settings.debug,
        lifespan=partial(database_lifespan, database_url=settings.database_url),
    )
    app.include_router(health.router)
    app.include_router(workflow_routes.router)
    return app


app = create_app(Settings())
