from __future__ import annotations

from fastapi.testclient import TestClient

from app.clients.claude_client import ClaudeReply
from app.main import app

from tests.helpers import mock_claude_replies


def test_mood_endpoint_empty_conversation() -> None:
    client = TestClient(app)
    response = client.get("/conversations/fresh-id/mood")
    assert response.status_code == 200
    body = response.json()
    assert body == {"mood_points": []}


def test_mood_endpoint_shape() -> None:
    client = TestClient(app)
    response = client.get("/conversations/test-conversation/mood")
    assert response.status_code == 200
    body = response.json()
    assert "mood_points" in body
    assert isinstance(body["mood_points"], list)


def test_mood_integration_after_chat() -> None:
    replies = [
        ClaudeReply(
            text='{"score": -0.5}',
            model="test-model",
            input_tokens=1,
            output_tokens=1,
        ),
        ClaudeReply(
            text="I hear you.",
            model="test-model",
            input_tokens=2,
            output_tokens=3,
        ),
    ]
    with mock_claude_replies(replies):
        client = TestClient(app)
        client.post(
            "/chat",
            json={"conversation_id": "moody", "message": "Feeling low"},
        )

    client = TestClient(app)
    response = client.get("/conversations/moody/mood")
    assert response.status_code == 200
    points = response.json()["mood_points"]
    assert len(points) == 1
    p0 = points[0]
    assert p0["conversation_id"] == "moody"
    assert p0["score"] == -0.5
    assert "id" in p0 and "created_at" in p0
