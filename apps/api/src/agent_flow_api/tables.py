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

    # Postgres fills in the id and timestamps (ADR-0002), and SQLAlchemy reads them back with
    # RETURNING in the same INSERT.
    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    name: Mapped[str]
    # The whole graph as one document (ADR-0003). Only graphs the API validated get here.
    graph: Mapped[dict[str, Any]] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    # shortcut: no onupdate yet (ADR-0002), since nothing updates a row until #32's PUT, which
    # adds it. A SQL onupdate isn't read back after UPDATE by default, so #32 also needs
    # eager_defaults=True or a refresh, or reading updated_at after the commit fails.
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
