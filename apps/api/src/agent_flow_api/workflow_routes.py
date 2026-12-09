"""Workflow endpoints. They only translate between HTTP and workflow_service."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from agent_flow_api import workflow_service
from agent_flow_api.database import get_session
from agent_flow_api.workflows import InvalidGraph, Workflow, WorkflowCreate

router = APIRouter()

Session = Annotated[AsyncSession, Depends(get_session)]


# shortcut: declaring a 422 replaces FastAPI's default 422 schema (HTTPValidationError) in
# /openapi.json, so a body that fails Pydantic validation returns a shape the schema doesn't
# describe. Document both as a union if a client ever needs to tell them apart by type.
@router.post(
    "/workflows",
    status_code=status.HTTP_201_CREATED,
    responses={422: {"model": InvalidGraph, "description": "The graph is not a valid DAG."}},
)
async def create_workflow(new: WorkflowCreate, session: Session) -> Workflow:
    try:
        return await workflow_service.create_workflow(session, new)
    except workflow_service.InvalidGraphError as error:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=[problem.model_dump() for problem in error.problems],
        ) from error


@router.get("/workflows/{workflow_id}", responses={404: {"description": "No such workflow."}})
async def get_workflow(workflow_id: UUID, session: Session) -> Workflow:
    workflow = await workflow_service.get_workflow(session, workflow_id)
    if workflow is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Workflow not found")
    return workflow
