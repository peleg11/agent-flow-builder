"""Saving and loading workflows: the rules, and the conversion between contract and table."""

from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm.attributes import flag_modified

from agent_flow_api.tables import WorkflowRow
from agent_flow_api.workflows import (
    GraphProblem,
    Workflow,
    WorkflowCreate,
    WorkflowSummary,
    validate_workflow_graph,
)


class InvalidGraphError(Exception):
    """The graph failed the engine's validation, so nothing was saved."""

    def __init__(self, problems: list[GraphProblem]) -> None:
        super().__init__(f"Invalid graph: {len(problems)} problem(s)")
        self.problems = problems


def check_graph(workflow: WorkflowCreate) -> None:
    # ADR-0003: the database only holds graphs that passed the engine's validation.
    problems = validate_workflow_graph(workflow.graph)
    if problems:
        raise InvalidGraphError(problems)


async def create_workflow(session: AsyncSession, new: WorkflowCreate) -> Workflow:
    check_graph(new)
    row = WorkflowRow(name=new.name, graph=new.graph.model_dump(mode="json"))
    session.add(row)
    await session.commit()
    return to_workflow(row)


async def get_workflow(session: AsyncSession, workflow_id: UUID) -> Workflow | None:
    row = await session.get(WorkflowRow, workflow_id)
    return None if row is None else to_workflow(row)


async def list_workflows(session: AsyncSession) -> Sequence[WorkflowSummary]:
    # Only the summary's columns: loading every graph just to drop it would waste the query.
    query = select(WorkflowRow.id, WorkflowRow.name, WorkflowRow.updated_at).order_by(
        WorkflowRow.updated_at.desc()
    )
    rows = await session.execute(query)
    return [WorkflowSummary.model_validate(row, from_attributes=True) for row in rows]


async def replace_workflow(
    session: AsyncSession, workflow_id: UUID, replacement: WorkflowCreate
) -> Workflow | None:
    check_graph(replacement)
    # Locked until the commit: a DELETE arriving mid-save would otherwise make the UPDATE match
    # no row, and SQLAlchemy's StaleDataError would surface as a 500. Now the DELETE waits.
    row = await session.get(WorkflowRow, workflow_id, with_for_update=True)
    if row is None:
        return None
    row.name = replacement.name
    row.graph = replacement.graph.model_dump(mode="json")
    # SQLAlchemy skips the UPDATE when the values are unchanged, and then onupdate never moves
    # updated_at. Every save counts as an update, so force it.
    flag_modified(row, "graph")
    await session.commit()
    return to_workflow(row)


async def delete_workflow(session: AsyncSession, workflow_id: UUID) -> bool:
    """Returns whether there was a workflow to delete."""
    row = await session.get(WorkflowRow, workflow_id)
    if row is None:
        return False
    await session.delete(row)
    await session.commit()
    return True


def to_workflow(row: WorkflowRow) -> Workflow:
    return Workflow.model_validate(row, from_attributes=True)
