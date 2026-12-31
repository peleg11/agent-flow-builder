# Shared commands for every package. CI runs these same recipes, so a green
# `just check` locally means the same checks pass on the PR.

# Lint, type check and test all three packages, then run the end-to-end tests.
check: engine api web e2e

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
web: check-api-types
    pnpm lint
    pnpm typecheck
    pnpm test

# Run the Playwright tests against the whole stack: Postgres from docker-compose.yml, the API and
# the web app. Playwright starts the last two. Needs Docker, and Chromium: see apps/web/README.md.
e2e: database
    cd apps/web && pnpm e2e

# Start everything for local development: Postgres, the API and the web app. Ctrl+C stops the last two.
dev: database
    #!/usr/bin/env bash
    set -euo pipefail
    # Not `fastapi dev`: it asks the terminal for its colours and waits for the answer, which Vite,
    # reading the same terminal, can swallow. The API then never starts and every request is a 502.
    (cd apps/api && exec uv run uvicorn agent_flow_api.main:app --reload) &
    trap "kill $!" EXIT
    cd apps/web && pnpm dev

# Start the local Postgres and bring its schema up to date.
database:
    docker compose up -d --wait
    cd apps/api && uv run alembic upgrade head

generated := justfile_directory() / "apps/web/src/api/generated"

# Regenerate the frontend's API types from the API's Pydantic models. Importing the app builds
# its schema without starting a server or touching the database. Never edit the output by hand.
generate-api-types out=generated:
    cd apps/api && uv run python -c 'import json; from agent_flow_api.main import app; print(json.dumps(app.openapi(), indent=2))' > "{{out}}/openapi.json"
    cd apps/web && pnpm exec openapi-typescript "{{out}}/openapi.json" -o "{{out}}/schema.ts"

# Fail if the committed API types don't match the API's models. Generates into a temp folder
# instead of over the committed files, so it never changes the working tree.
check-api-types:
    #!/usr/bin/env bash
    set -euo pipefail
    fresh="$(mktemp -d)"
    trap 'rm -rf "$fresh"' EXIT
    "{{just_executable()}}" generate-api-types "$fresh" > /dev/null
    diff -ru "{{generated}}" "$fresh" || { echo "API types are stale: run 'just generate-api-types' and commit the result."; exit 1; }
