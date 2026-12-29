from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_reports_models_not_configured():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["models"] == "not_configured"


def test_detect_requires_api_key_and_does_not_invent_boxes():
    denied = client.post("/v1/detect-players", json={"timestamps": [1.0]})
    assert denied.status_code == 401
    ok = client.post(
        "/v1/detect-players",
        json={"timestamps": [1.0]},
        headers={"X-API-Key": "change-me-ai"},
    )
    assert ok.status_code == 200
    body = ok.json()
    assert body["status"] == "not_configured"
    assert body["frames"] == []
