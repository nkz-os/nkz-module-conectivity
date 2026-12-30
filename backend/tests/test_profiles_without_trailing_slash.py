"""The gateway forwards /api/connectivity/profiles without the trailing slash;
the collection must be served there, not redirected (a redirect does not
survive the gateway's proxy). Synthetic tenants only."""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

BODY = {
    "name": "New Profile",
    "sdm_entity_type": "Device",
    "mappings": [{"incoming_key": "t", "target_attribute": "temperature", "type": "Number"}],
    "is_public": False,
}


@pytest.fixture
def raw_client(mock_orion_client):
    with patch("app.main.app.orion", return_value=mock_orion_client):
        from app.main import app

        with TestClient(app, follow_redirects=False) as tc:
            yield tc


@pytest.mark.parametrize("path", ["/api/connectivity/profiles", "/api/connectivity/profiles/"])
def test_list_is_served_with_and_without_slash(raw_client, auth_headers, path):
    r = raw_client.get(path, headers=auth_headers)
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("application/json")


@pytest.mark.parametrize("path", ["/api/connectivity/profiles", "/api/connectivity/profiles/"])
def test_create_is_served_with_and_without_slash(raw_client, auth_headers, mock_orion_client, path):
    r = raw_client.post(path, headers=auth_headers, json=BODY)
    assert r.status_code == 201
    mock_orion_client.create_entity.assert_called_once()


def test_without_slash_still_requires_auth(raw_client):
    assert raw_client.get("/api/connectivity/profiles").status_code == 401
