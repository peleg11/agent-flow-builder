"""The database engine's lifetime, and the session dependency routes use."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine


@asynccontextmanager
async def database_lifespan(app: FastAPI, database_url: str) -> AsyncGenerator[None]:
    # Created here, not at import time, so importing the app never touches the database and
    # each app (one per test, say) gets its own connection pool.
    engine = create_async_engine(database_url)
    # expire_on_commit=False: by default a commit expires every loaded attribute, and reading
    # one again would then need a query. Async sessions can't run that query implicitly, so
    # returning a row's values after a commit would fail. SQLAlchemy's asyncio docs advise this.
    app.state.session_factory = async_sessionmaker(engine, expire_on_commit=False)
    try:
        yield
    finally:
        await engine.dispose()


async def get_session(request: Request) -> AsyncGenerator[AsyncSession]:
    """FastAPI dependency: one session per request, closed when the request ends."""
    session_factory: async_sessionmaker[AsyncSession] = request.app.state.session_factory
    async with session_factory() as session:
        yield session
