from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from typing import TYPE_CHECKING
from unittest.mock import patch

if TYPE_CHECKING:
    from app.clients.claude_client import ClaudeReply


@contextmanager
def mock_claude_replies(replies: list["ClaudeReply"]) -> Iterator[None]:
    """Patch LLM calls in both mood and chat services (per-module import binding)."""
    it = iter(replies)

    def _fake(*args, **kwargs):
        return next(it)

    with (
        patch("app.services.mood_service.complete", side_effect=_fake),
        patch("app.services.chat_service.complete", side_effect=_fake),
    ):
        yield
