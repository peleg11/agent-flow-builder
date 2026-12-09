"""The workflow API contract: what a workflow and its graph look like over HTTP (ADR-0003)."""

from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, JsonValue

from agent_flow_engine import graph as engine


class ContractModel(BaseModel):
    # Unknown fields are rejected, not dropped: a typo like "promt" or a field from a newer
    # client fails loudly with a 422 instead of being saved as if it were never sent.
    model_config = ConfigDict(extra="forbid")


class LlmConfig(ContractModel):
    type: Literal["llm"]
    model: str
    prompt: str


class McpConfig(ContractModel):
    type: Literal["mcp"]
    server: str
    tool: str
    arguments: dict[str, JsonValue] = Field(default_factory=dict)


class BranchConfig(ContractModel):
    type: Literal["branch"]
    condition: str


class TransformConfig(ContractModel):
    type: Literal["transform"]
    expression: str


# Pydantic reads `type` and validates against that one model, so an error names the right
# fields and an unknown type is a single clear error instead of one per union member.
NodeConfig = Annotated[
    LlmConfig | McpConfig | BranchConfig | TransformConfig, Field(discriminator="type")
]


class Position(ContractModel):
    """Where the node sits on the canvas."""

    x: float
    y: float


class WorkflowNode(ContractModel):
    id: str
    position: Position
    config: NodeConfig


class WorkflowEdge(ContractModel):
    source: str
    target: str


class WorkflowGraph(ContractModel):
    nodes: list[WorkflowNode]
    edges: list[WorkflowEdge]


class WorkflowCreate(ContractModel):
    """The body of `POST /workflows`: what the client chooses. The server sets the rest."""

    name: str
    graph: WorkflowGraph


class Workflow(WorkflowCreate):
    id: UUID
    created_at: datetime
    updated_at: datetime


class GraphProblem(ContractModel):
    """One reason a graph is invalid, so the editor can point at the broken nodes."""

    # The engine's Literal, not a copy, so a new problem code reaches the schema on its own.
    code: engine.ProblemCode
    message: str
    node_ids: list[str]


class InvalidGraph(ContractModel):
    """The 422 body for a graph that failed validation."""

    # `detail` because HTTPException puts its payload there, the same key as FastAPI's own
    # 404 and 422 bodies.
    detail: list[GraphProblem]


def to_api_problem(problem: engine.GraphProblem) -> GraphProblem:
    return GraphProblem.model_validate(problem, from_attributes=True)


def validate_workflow_graph(graph: WorkflowGraph) -> list[GraphProblem]:
    """Check the graph with the engine. An empty list means it is a valid DAG."""
    engine_graph = engine.Graph(
        nodes=tuple(engine.Node(node.id, node.config.type) for node in graph.nodes),
        edges=tuple(engine.Edge(edge.source, edge.target) for edge in graph.edges),
    )
    return [to_api_problem(problem) for problem in engine.validate_graph(engine_graph)]
