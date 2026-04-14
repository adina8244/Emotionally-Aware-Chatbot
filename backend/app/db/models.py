from __future__ import annotations

from typing import TypedDict


class MessageRow(TypedDict):
    id: int
    conversation_id: str
    role: str
    content: str
    created_at: str
    mood_score: float | None
