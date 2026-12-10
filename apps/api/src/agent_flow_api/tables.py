"""Database tables as SQLAlchemy models. Storage only: the API contract lives in workflows.py."""

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class WorkflowRow(Base):
    __tablename__ = "workflows"
    # A SQL onupdate isn't read back after an UPDATE by default: SQLAlchemy expires it, and
    # reading it after the commit would need a query an async session can't run implicitly.
    # eager_defaults makes the UPDATE return it with RETURNING instead.
    # RUF012 is ignored: the fix it suggests, ClassVar, fails mypy, because SQLAlchemy's base class
    # declares __mapper_args__ as an instance variable. SQLAlchemy reads it once, at class setup.
    __mapper_args__ = {"eager_defaults": True}  # noqa: RUF012

    # Postgres fills in the id and timestamps (ADR-0002), and SQLAlchemy reads them back with
    # RETURNING in the same INSERT.
    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    name: Mapped[str]
    # The whole graph as one document (ADR-0003). Only graphs the API validated get here.
    graph: Mapped[dict[str, Any]] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    # The app sets it on UPDATE, not a trigger (ADR-0002). The database clock, like created_at.
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
