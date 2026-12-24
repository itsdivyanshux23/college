import pytest

from app.security import resolve_secret_key


def test_development_can_use_local_fallback():
    assert resolve_secret_key("development", None) == "local-development-key-change-before-deploy"


def test_production_requires_configured_secret():
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        resolve_secret_key("production", None)


def test_production_uses_configured_secret():
    configured = "a-long-random-production-secret"
    assert resolve_secret_key("production", configured) == configured
