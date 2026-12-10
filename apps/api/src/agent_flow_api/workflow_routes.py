"""Workflow endpoints. They only translate between HTTP and workflow_service."""

from collections.abc import Sequence
from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from agent_flow_api import workflow_service
from agent_flow_api.database import get_session
from agent_flow_api.workflows import (
    InvalidGraph,
    InvalidRequest,
    NotFound,
    Workflow,
    WorkflowCreate,
    WorkflowSummary,
)

router = APIRouter()

SessionDep = Annotated[AsyncSession, Depends(get_session)]

NOT_FOUND: dict[int | str, dict[str, Any]] = {
    404: {"model": NotFound, "description": "No such workflow."}
}
INVALID: dict[int | str, dict[str, Any]] = {
    422: {
        # Both 422 bodies, so a client can tell them apart: graph problems have `code`.
        "model": InvalidGraph | InvalidRequest,
        "description": "The graph is not a valid DAG, or the body doesn't match the schema.",
    }
}


def invalid_graph_response(error: workflow_service.InvalidGraphError) -> JSONResponse:
    body = InvalidGraph(detail=error.problems)
    return JSONResponse(body.model_dump(mode="json"), status.HTTP_422_UNPROCESSABLE_CONTENT)


def not_found() -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detail="Workflow not found")


@router.post(
    "/workflows",
    status_code=status.HTTP_201_CREATED,
    # Set explicitly because the function can also return a 422 JSONResponse.
    response_model=Workflow,
    responses=INVALID,
)
async def create_workflow(new: WorkflowCreate, session: SessionDep) -> Workflow | JSONResponse:
    try:
        return await workflow_service.create_workflow(session, new)
    except workflow_service.InvalidGraphError as error:
        return invalid_graph_response(error)


@router.get("/workflows")
async def list_workflows(session: SessionDep) -> Sequence[WorkflowSummary]:
    return await workflow_service.list_workflows(session)


@router.get("/workflows/{workflow_id}", responses=NOT_FOUND)
async def get_workflow(workflow_id: UUID, session: SessionDep) -> Workflow:
    workflow = await workflow_service.get_workflow(session, workflow_id)
    if workflow is None:
        raise not_found()
    return workflow


@router.put("/workflows/{workflow_id}", response_model=Workflow, responses=NOT_FOUND | INVALID)
async def replace_workflow(
    workflow_id: UUID, replacement: WorkflowCreate, session: SessionDep
) -> Workflow | JSONResponse:
    try:
        workflow = await workflow_service.replace_workflow(session, workflow_id, replacement)
    except workflow_service.InvalidGraphError as error:
        return invalid_graph_response(error)
    if workflow is None:
        raise not_found()
    return workflow


@router.delete(
    "/workflows/{workflow_id}", status_code=status.HTTP_204_NO_CONTENT, responses=NOT_FOUND
)
async def delete_workflow(workflow_id: UUID, session: SessionDep) -> None:
    if not await workflow_service.delete_workflow(session, workflow_id):
        raise not_found()
