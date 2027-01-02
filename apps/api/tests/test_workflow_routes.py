import json
from collections.abc import Iterator
from datetime import datetime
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


CHAIN = {"nodes": [llm_node("a"), llm_node("b")], "edges": [{"source": "a", "target": "b"}]}
CYCLE = {
    "nodes": [llm_node("a"), llm_node("b")],
    "edges": [{"source": "a", "target": "b"}, {"source": "b", "target": "a"}],
}


def create(client: TestClient, name: str) -> dict[str, Any]:
    response = client.post("/workflows", json={"name": name, "graph": CHAIN})
    assert response.status_code == 201
    workflow: dict[str, Any] = response.json()
    return workflow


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
    response = client.post("/workflows", json={"name": "Loop", "graph": CYCLE})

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


@pytest.mark.parametrize(
    ("position", "arguments"),
    [
        ({"x": float("inf"), "y": 0}, {}),
        ({"x": "inf", "y": 0}, {}),
        ({"x": 0, "y": 0}, {"limit": float("nan")}),
        ({"x": 0, "y": 0}, {"filter": {"scores": [1, float("nan")]}}),
    ],
    ids=["position", "position-as-string", "argument", "nested-argument"],
)
def test_a_non_finite_number_gets_the_documented_validation_422(
    client: TestClient, position: dict[str, Any], arguments: dict[str, Any]
) -> None:
    config = {"type": "mcp", "server": "github", "tool": "search", "arguments": arguments}
    graph = {"nodes": [{"id": "a", "position": position, "config": config}], "edges": []}
    # Encoded here because the client's own `json=` refuses to write Infinity and NaN.
    body = json.dumps({"name": "Not finite", "graph": graph})

    response = client.post("/workflows", content=body, headers={"Content-Type": "application/json"})

    assert response.status_code == 422
    # Strict, because `response.json()` accepts a bare Infinity or NaN and a browser doesn't.
    InvalidRequest.model_validate(json.loads(response.text, parse_constant=pytest.fail))


def test_deeply_nested_rejected_input_still_gets_a_422(client: TestClient) -> None:
    # Pydantic's own JSON serializer gives up at about 255 levels, and the 422 echoes the input.
    nested: list[Any] = []
    for _ in range(300):
        nested = [nested]

    response = client.post("/workflows", json={"name": "Deep", "graph": CHAIN, "extra": nested})

    assert response.status_code == 422
    # Not InvalidRequest: validating a body this deep hits Pydantic's limit in the test itself.
    [problem] = response.json()["detail"]
    assert problem["loc"] == ["body", "extra"]


def test_an_unknown_id_returns_404(client: TestClient) -> None:
    response = client.get(f"/workflows/{uuid4()}")

    assert response.status_code == 404
    NotFound.model_validate(response.json())


def test_the_list_has_each_workflow_without_its_graph_newest_first(client: TestClient) -> None:
    older = create(client, "Older")
    newer = create(client, "Newer")

    response = client.get("/workflows")

    assert response.status_code == 200
    # Other tests share this database and leave rows behind, so look only at this test's rows.
    ours = [item for item in response.json() if item["id"] in {older["id"], newer["id"]}]
    assert ours == [
        {"id": newer["id"], "name": "Newer", "updated_at": newer["updated_at"]},
        {"id": older["id"], "name": "Older", "updated_at": older["updated_at"]},
    ]


def test_a_replaced_workflow_has_the_new_name_and_graph(client: TestClient) -> None:
    workflow = create(client, "Draft")
    graph = {"nodes": [llm_node("only")], "edges": []}

    replaced = client.put(f"/workflows/{workflow['id']}", json={"name": "Final", "graph": graph})

    assert replaced.status_code == 200
    body = replaced.json()
    assert (body["id"], body["name"], body["graph"]) == (workflow["id"], "Final", graph)
    assert body["created_at"] == workflow["created_at"]
    assert datetime.fromisoformat(body["updated_at"]) > datetime.fromisoformat(
        workflow["updated_at"]
    )
    assert client.get(f"/workflows/{workflow['id']}").json() == body


def test_saving_without_changes_still_moves_updated_at(client: TestClient) -> None:
    workflow = create(client, "Same")

    saved = client.put(f"/workflows/{workflow['id']}", json={"name": "Same", "graph": CHAIN})

    assert datetime.fromisoformat(saved.json()["updated_at"]) > datetime.fromisoformat(
        workflow["updated_at"]
    )


def test_a_replacement_with_a_cycle_is_rejected_and_changes_nothing(client: TestClient) -> None:
    workflow = create(client, "Draft")

    response = client.put(f"/workflows/{workflow['id']}", json={"name": "Loop", "graph": CYCLE})

    assert response.status_code == 422
    [problem] = InvalidGraph.model_validate(response.json()).detail
    assert problem.code == "cycle"
    assert client.get(f"/workflows/{workflow['id']}").json() == workflow


def test_replacing_an_unknown_id_returns_404(client: TestClient) -> None:
    response = client.put(f"/workflows/{uuid4()}", json={"name": "Ghost", "graph": CHAIN})

    assert response.status_code == 404
    NotFound.model_validate(response.json())


def test_a_deleted_workflow_is_gone(client: TestClient) -> None:
    workflow = create(client, "Doomed")

    response = client.delete(f"/workflows/{workflow['id']}")

    assert response.status_code == 204
    assert response.content == b""
    assert client.get(f"/workflows/{workflow['id']}").status_code == 404


def test_deleting_an_unknown_id_returns_404(client: TestClient) -> None:
    response = client.delete(f"/workflows/{uuid4()}")

    assert response.status_code == 404
    NotFound.model_validate(response.json())


@pytest.mark.parametrize(
    ("path", "method"), [("/workflows", "post"), ("/workflows/{workflow_id}", "put")]
)
def test_the_schema_documents_both_422_bodies(client: TestClient, path: str, method: str) -> None:
    # The frontend's types are generated from this schema (#33), so both bodies must be in it.
    schema = client.get("/openapi.json").json()

    invalid = schema["paths"][path][method]["responses"]["422"]
    assert invalid["content"]["application/json"]["schema"]["anyOf"] == [
        {"$ref": "#/components/schemas/InvalidGraph"},
        {"$ref": "#/components/schemas/InvalidRequest"},
    ]
    # No dangling references: every model the union points at is defined.
    defined = schema["components"]["schemas"].keys()
    assert {"InvalidGraph", "InvalidRequest", "InvalidField", "NotFound"} <= defined
