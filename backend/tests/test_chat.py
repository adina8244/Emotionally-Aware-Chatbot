from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.clients.claude_client import ClaudeReply
from app.main import app

from tests.helpers import mock_claude_replies


def test_health() -> None:
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"ok": True}


def test_conversation_messages_empty() -> None:
    client = TestClient(app)
    response = client.get("/conversations/new-thread/messages")
    assert response.status_code == 200
    assert response.json() == {"messages": []}


@pytest.mark.parametrize(
    ("payload", "detail_substr"),
    [
        ({}, "conversation_id"),
        ({"conversation_id": "c"}, "message"),
        ({"message": "hi"}, "conversation_id"),
    ],
)
def test_chat_validation_missing_fields(
    payload: dict, detail_substr: str
) -> None:
    client = TestClient(app)
    response = client.post("/chat", json=payload)
    assert response.status_code == 422
    assert detail_substr in response.text


def test_chat_validation_empty_strings() -> None:
    client = TestClient(app)
    response = client.post(
        "/chat",
        json={"conversation_id": "", "message": "hi"},
    )
    assert response.status_code == 422


def test_chat_validation_message_too_long() -> None:
    client = TestClient(app)
    response = client.post(
        "/chat",
        json={"conversation_id": "c", "message": "x" * 4001},
    )
    assert response.status_code == 422


def test_chat_validation_conversation_id_too_long() -> None:
    client = TestClient(app)
    response = client.post(
        "/chat",
        json={"conversation_id": "x" * 101, "message": "hi"},
    )
    assert response.status_code == 422


def test_chat_post_integration_with_mocked_llm() -> None:
    replies = [
        ClaudeReply(
            text='{"score": 0.25}',
            model="test-model",
            input_tokens=10,
            output_tokens=5,
        ),
        ClaudeReply(
            text="Thanks for sharing.",
            model="test-model",
            input_tokens=20,
            output_tokens=15,
        ),
    ]
    with mock_claude_replies(replies):
        client = TestClient(app)
        response = client.post(
            "/chat",
            json={"conversation_id": "c1", "message": "Hello there"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["conversation_id"] == "c1"
    assert body["reply"] == "Thanks for sharing."
    assert body["mood_score"] == 0.25
    assert body["model"] == "test-model"
    assert body["input_tokens"] == 20
    assert body["output_tokens"] == 15

    client = TestClient(app)
    messages = client.get("/conversations/c1/messages").json()["messages"]
    assert len(messages) == 2
    assert messages[0]["role"] == "user"
    assert messages[0]["content"] == "Hello there"
    assert messages[0]["mood_score"] == 0.25
    assert messages[1]["role"] == "assistant"
    assert messages[1]["content"] == "Thanks for sharing."
