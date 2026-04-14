from __future__ import annotations

from unittest.mock import patch

import pytest

from app.clients.claude_client import ClaudeReply
from app.services.mood_service import clamp_score, score_user_message


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        (-2.0, -1.0),
        (2.0, 1.0),
        (-1.0, -1.0),
        (1.0, 1.0),
        (0.0, 0.0),
        (0.333, 0.333),
    ],
)
def test_clamp_score(value: float, expected: float) -> None:
    assert clamp_score(value) == expected


def test_score_user_message_parses_and_clamps() -> None:
    reply = ClaudeReply(
        text='{"score": 1.9}',
        model="test-model",
        input_tokens=1,
        output_tokens=1,
    )
    with patch("app.services.mood_service.complete", return_value=reply):
        assert score_user_message("feeling great") == 1.0


def test_score_user_message_negative_clamped() -> None:
    reply = ClaudeReply(
        text='{"score": -3}',
        model="test-model",
        input_tokens=1,
        output_tokens=1,
    )
    with patch("app.services.mood_service.complete", return_value=reply):
        assert score_user_message("rough day") == -1.0


@pytest.mark.parametrize(
    "bad_text",
    ["not json", '{"mood": 0}', '{"score": "x"}', '{"score": 0.5} trailing'],
)
def test_score_user_message_invalid_output_raises(bad_text: str) -> None:
    reply = ClaudeReply(
        text=bad_text,
        model="test-model",
        input_tokens=1,
        output_tokens=1,
    )
    with patch("app.services.mood_service.complete", return_value=reply):
        with pytest.raises(ValueError, match="Failed to parse mood score"):
            score_user_message("anything")
