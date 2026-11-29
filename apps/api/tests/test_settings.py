import pytest
from pydantic import ValidationError

from agent_flow_api.settings import Settings


def test_debug_is_off_by_default(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("AGENT_FLOW_API_DEBUG", raising=False)

    assert Settings(_env_file=None).debug is False


def test_debug_is_read_from_the_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("AGENT_FLOW_API_DEBUG", "true")

    assert Settings(_env_file=None).debug is True


def test_a_database_url_without_the_psycopg_driver_is_rejected(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("AGENT_FLOW_API_DATABASE_URL", "postgresql://user:pass@localhost/db")

    with pytest.raises(ValidationError, match="database_url"):
        Settings(_env_file=None)
