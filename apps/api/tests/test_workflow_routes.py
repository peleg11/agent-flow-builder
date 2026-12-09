from collections.abc import Iterator
from typing import Any
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from agent_flow_api.main import create_app
from agent_flow_api.settings import Settings
from agent_flow_api.workflows import InvalidGraph, InvalidRequest, NotFound


@pytest.fixture
def client(database_url: str) -> Iterator[TestClient]:
    app = create_app(Settings(_env_file=None, database_url=database_url))
    with TestClient(app) as client:  # `with` runs the lifespan, which creates the engine.
        yield client


def llm_node(node_id: str) -> dict[str, Any]:
    config = {"type": "llm", "model": "claude-sonnet-5-5", "prompt": "Summarize {input}"}
    return {"id": node_id, "position": {"x": 0.0, "y": 0.0}, "config": config}


def test_a_created_workflow_can_be_read_back(client: TestClient) -> None:
    graph = {"nodes": [llm_node("a"), llm_node("b")], "edges": [{"source": "a", "target": "b"}]}

    created = client.post("/workflows", json={"name": "Triage", "graph": graph})

    assert created.status_code == 201
    workflow = created.json()
    assert workflow["name"] == "Triage"
    assert workflow["graph"] == graph
    assert workflow["created_at"] == workflow["updated_at"]

    fetched = client.get(f"/workflows/{workflow['id']}")

    assert fetched.status_code == 200
    assert fetched.json() == workflow


def test_a_graph_with_a_cycle_is_rejected_with_its_problems(client: TestClient) -> None:
    graph = {
        "nodes": [llm_node("a"), llm_node("b")],
        "edges": [{"source": "a", "target": "b"}, {"source": "b", "target": "a"}],
    }

    response = client.post("/workflows", json={"name": "Loop", "graph": graph})

    assert response.status_code == 422
    [problem] = InvalidGraph.model_validate(response.json()).detail
    assert problem.code == "cycle"
    assert problem.node_ids == ["a", "b"]


def test_a_malformed_body_gets_the_documented_validation_422(client: TestClient) -> None:
    node = {"id": "a", "position": {"x": 0, "y": 0}, "config": {"type": "sql"}}

    response = client.post("/workflows", json={"name": "Bad", "graph": {"nodes": [node]}})

    assert response.status_code == 422
    # Validating with the model the schema advertises is what checks that they agree.
    InvalidRequest.model_validate(response.json())


def test_an_unknown_id_returns_404(client: TestClient) -> None:
    response = client.get(f"/workflows/{uuid4()}")

    assert response.status_code == 404
    NotFound.model_validate(response.json())


def test_the_schema_documents_both_422_bodies(client: TestClient) -> None:
    # The frontend's types are generated from this schema (#33), so both bodies must be in it.
    schema = client.get("/openapi.json").json()

    invalid = schema["paths"]["/workflows"]["post"]["responses"]["422"]
    assert invalid["content"]["application/json"]["schema"]["anyOf"] == [
        {"$ref": "#/components/schemas/InvalidGraph"},
        {"$ref": "#/components/schemas/InvalidRequest"},
    ]
    # No dangling references: every model the union points at is defined.
    defined = schema["components"]["schemas"].keys()
    assert {"InvalidGraph", "InvalidRequest", "InvalidField", "NotFound"} <= defined
