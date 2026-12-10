"""Saving and loading workflows: the rules, and the conversion between contract and table."""

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from agent_flow_api.tables import WorkflowRow
from agent_flow_api.workflows import (
    GraphProblem,
    Workflow,
    WorkflowCreate,
    validate_workflow_graph,
)


class InvalidGraphError(Exception):
    """The graph failed the engine's validation, so nothing was saved."""

    def __init__(self, problems: list[GraphProblem]) -> None:
        super().__init__(f"Invalid graph: {len(problems)} problem(s)")
        self.problems = problems


async def create_workflow(session: AsyncSession, new: WorkflowCreate) -> Workflow:
    # ADR-0003: the database only holds graphs that passed the engine's validation.
    problems = validate_workflow_graph(new.graph)
    if problems:
        raise InvalidGraphError(problems)
    row = WorkflowRow(name=new.name, graph=new.graph.model_dump(mode="json"))
    session.add(row)
    await session.commit()
    return to_workflow(row)


async def get_workflow(session: AsyncSession, workflow_id: UUID) -> Workflow | None:
    row = await session.get(WorkflowRow, workflow_id)
    return None if row is None else to_workflow(row)


def to_workflow(row: WorkflowRow) -> Workflow:
    return Workflow.model_validate(row, from_attributes=True)
