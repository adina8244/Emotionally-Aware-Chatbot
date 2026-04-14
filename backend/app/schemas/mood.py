from __future__ import annotations

from pydantic import BaseModel


class MoodPoint(BaseModel):
    id: int
    conversation_id: str
    score: float
    created_at: str
