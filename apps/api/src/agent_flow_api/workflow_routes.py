"""Workflow endpoints. They only translate between HTTP and workflow_service."""

from typing import Annotated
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
)

router = APIRouter()

SessionDep = Annotated[AsyncSession, Depends(get_session)]


@router.post(
    "/workflows",
    status_code=status.HTTP_201_CREATED,
    # Set explicitly because the function can also return the 422 JSONResponse below.
    response_model=Workflow,
    responses={
        422: {
            # Both 422 bodies, so a client can tell them apart: graph problems have `code`.
            "model": InvalidGraph | InvalidRequest,
            "description": "The graph is not a valid DAG, or the body doesn't match the schema.",
        }
    },
)
async def create_workflow(new: WorkflowCreate, session: SessionDep) -> Workflow | JSONResponse:
    try:
        return await workflow_service.create_workflow(session, new)
    except workflow_service.InvalidGraphError as error:
        body = InvalidGraph(detail=error.problems)
        return JSONResponse(body.model_dump(mode="json"), status.HTTP_422_UNPROCESSABLE_CONTENT)


@router.get(
    "/workflows/{workflow_id}",
    responses={404: {"model": NotFound, "description": "No such workflow."}},
)
async def get_workflow(workflow_id: UUID, session: SessionDep) -> Workflow:
    workflow = await workflow_service.get_workflow(session, workflow_id)
    if workflow is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Workflow not found")
    return workflow
