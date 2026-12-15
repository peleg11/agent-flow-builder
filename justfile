# Shared commands for every package. CI runs these same recipes, so a green
# `just check` locally means the same checks pass on the PR.

# Lint, type check and test all three packages.
check: engine api web

# Run from the engine's folder so `uv run` syncs only the engine and its dev tools.
[working-directory('packages/engine')]
engine:
    uv run ruff check
    uv run ruff format --check
    uv run mypy
    uv run pytest

[working-directory('apps/api')]
api:
    uv run ruff check
    uv run ruff format --check
    uv run mypy
    uv run pytest

[working-directory('apps/web')]
web:
    pnpm lint
    pnpm typecheck
    pnpm test

# Regenerate the frontend's API types from the API's Pydantic models. Importing the app builds
# its schema without starting a server or touching the database. Never edit the output by hand.
generate-api-types:
    cd apps/api && uv run python -c 'import json; from agent_flow_api.main import app; print(json.dumps(app.openapi(), indent=2))' > ../web/src/api/generated/openapi.json
    cd apps/web && pnpm exec openapi-typescript src/api/generated/openapi.json -o src/api/generated/schema.ts
