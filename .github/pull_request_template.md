## What

<!-- What this PR changes, in a few bullets. -->

## Why

<!-- The problem it solves or the issue goal it meets. -->

## How to test

<!-- Commands to run and what to check. If nothing can be run, say what to review. -->

## Walkthrough

<!-- For each changed file: what it does and why it changed. -->

**Why this approach:**

**Alternatives considered:**

Closes #

## Data flow

<!-- Replace the example with the path data takes through the changed code: where it comes in, each file or function it passes through, where it ends up, and the error paths. About 10 boxes or fewer, labelled with real file and function names. Put the changed boxes in the `changed` class. A PR with no data flow (CI, docs, a dependency bump) writes "No data flow change" instead of a diagram. -->

```mermaid
flowchart LR
    browser[Browser] -->|POST /workflows| route["workflow_routes.py<br/>create_workflow"]
    route --> service["workflow_service.py<br/>create_workflow"]
    service --> check["workflow_service.py<br/>check_graph"]
    service -->|graph is valid| table[("tables.py<br/>WorkflowRow: workflows")]
    check -.->|InvalidGraphError| error["workflow_routes.py<br/>invalid_graph_response: 422"]
    classDef changed fill:#fde68a,stroke:#b45309,color:#000
    class check changed
```

## What I learned

<!-- Questions about this PR, with their correct answers, so the author can check they understand it. Claude asks the author first, then writes them here. -->
