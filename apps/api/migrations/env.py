"""Runs Alembic migrations over an async connection, as ADR-0002 decides."""

import asyncio
from logging.config import fileConfig

from alembic import context
from sqlalchemy import Connection
from sqlalchemy.ext.asyncio import create_async_engine

from agent_flow_api.settings import Settings

config = context.config

if config.config_file_name is not None:
    # Without disable_existing_loggers=False, running migrations from the test fixture would
    # silence every logger created before it, including the app's.
    fileConfig(config.config_file_name, disable_existing_loggers=False)

# Callers such as the test fixture can point migrations at another database by setting
# sqlalchemy.url. Otherwise the URL comes from Settings, the same place the app reads it.
database_url = config.get_main_option("sqlalchemy.url") or Settings().database_url

# shortcut: no models yet, so autogenerate has nothing to compare against. Point this at
# the models' Base.metadata when the first table lands (#31).
target_metadata = None


def run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    engine = create_async_engine(database_url)
    try:
        async with engine.connect() as connection:
            await connection.run_sync(run_migrations)
    finally:
        await engine.dispose()


# Offline mode (`alembic upgrade --sql`) prints SQL for someone else to run. We always run
# migrations ourselves, so it isn't supported, and asking for it fails loudly.
if context.is_offline_mode():
    raise SystemExit("Offline mode is not supported. Run migrations against a database.")
asyncio.run(run_migrations_online())
