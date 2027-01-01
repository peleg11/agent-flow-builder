"""Builds the FastAPI app. `app` is the object `fastapi dev` serves."""

from functools import partial

from fastapi import FastAPI, Request, Response, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from pydantic_core import to_json

from agent_flow_api import health, workflow_routes
from agent_flow_api.database import database_lifespan
from agent_flow_api.settings import Settings


async def invalid_request_response(_: Request, error: RequestValidationError) -> Response:
    # FastAPI's own handler crashes with a 500 when the rejected input it echoes back holds
    # Infinity or NaN, which JSON can't express. This sends the same body with them as strings.
    body = to_json({"detail": jsonable_encoder(error.errors())}, inf_nan_mode="strings")
    return Response(body, status.HTTP_422_UNPROCESSABLE_CONTENT, media_type="application/json")


def create_app(settings: Settings) -> FastAPI:
    # Settings come in as a parameter so tests can build an app with any configuration.
    app = FastAPI(
        title="agent-flow-builder API",
        debug=settings.debug,
        lifespan=partial(database_lifespan, database_url=settings.database_url),
        exception_handlers={RequestValidationError: invalid_request_response},
    )
    app.include_router(health.router)
    app.include_router(workflow_routes.router)
    return app


app = create_app(Settings())
