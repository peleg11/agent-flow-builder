from dataclasses import fields
from typing import Any, get_args

import pytest
from pydantic import ValidationError

from agent_flow_api.workflows import (
    BranchConfig,
    GraphProblem,
    LlmConfig,
    McpConfig,
    TransformConfig,
    Workflow,
    WorkflowGraph,
    to_api_problem,
    validate_workflow_graph,
)
from agent_flow_engine import graph as engine


def node(node_id: str, config: dict[str, Any]) -> dict[str, Any]:
    return {"id": node_id, "position": {"x": 0, "y": 0}, "config": config}


LLM = {"type": "llm", "model": "claude-sonnet-5-5", "prompt": "Summarize {input}"}


def test_a_workflow_with_every_node_type_parses() -> None:
    workflow = Workflow.model_validate(
        {
            "id": "6f1c2a4e-8b1d-4c3a-9e2f-0a1b2c3d4e5f",
            "name": "Triage",
            "created_at": "2026-11-29T12:00:00Z",
            "updated_at": "2026-11-29T12:00:00Z",
            "graph": {
                "nodes": [
                    node("a", LLM),
                    node("b", {"type": "mcp", "server": "github", "tool": "create_issue"}),
                    node("c", {"type": "branch", "condition": "input.ok"}),
                    node("d", {"type": "transform", "expression": "input.title"}),
                ],
                "edges": [{"source": "a", "target": "b"}],
            },
        }
    )

    configs = [type(n.config) for n in workflow.graph.nodes]
    assert configs == [LlmConfig, McpConfig, BranchConfig, TransformConfig]
    assert workflow.graph.nodes[1].config == McpConfig(
        type="mcp", server="github", tool="create_issue", arguments={}
    )


def test_an_unknown_node_type_is_rejected() -> None:
    with pytest.raises(ValidationError, match="does not match any of the expected tags"):
        WorkflowGraph.model_validate({"nodes": [node("a", {"type": "sql"})], "edges": []})


def test_an_unknown_field_is_rejected() -> None:
    with pytest.raises(ValidationError, match="promt"):
        WorkflowGraph.model_validate({"nodes": [node("a", {**LLM, "promt": "typo"})], "edges": []})


def test_a_valid_graph_has_no_problems() -> None:
    graph = WorkflowGraph.model_validate(
        {"nodes": [node("a", LLM), node("b", LLM)], "edges": [{"source": "a", "target": "b"}]}
    )

    assert validate_workflow_graph(graph) == []


def test_a_cycle_is_reported_with_its_nodes() -> None:
    graph = WorkflowGraph.model_validate(
        {
            "nodes": [node("a", LLM), node("b", LLM)],
            "edges": [{"source": "a", "target": "b"}, {"source": "b", "target": "a"}],
        }
    )

    [problem] = validate_workflow_graph(graph)

    assert problem.code == "cycle"
    assert problem.node_ids == ["a", "b"]


@pytest.mark.parametrize("code", get_args(engine.ProblemCode))
def test_every_engine_problem_converts_to_the_api_type(code: engine.ProblemCode) -> None:
    # Guards against the hand-kept twins drifting apart (#30): same fields, every code.
    assert {f.name for f in fields(engine.GraphProblem)} == set(GraphProblem.model_fields)

    problem = to_api_problem(engine.GraphProblem(code, "message", ("a", "b")))

    assert problem == GraphProblem(code=code, message="message", node_ids=["a", "b"])
