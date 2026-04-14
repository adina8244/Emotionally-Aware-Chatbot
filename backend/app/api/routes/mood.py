from __future__ import annotations

from fastapi import APIRouter

from app.db.database import get_mood_points

router = APIRouter()


@router.get("/conversations/{conversation_id}/mood")
def conversation_mood(conversation_id: str) -> dict:
    rows = get_mood_points(conversation_id)
    mood_points = [
        {
            "id": row["id"],
            "conversation_id": conversation_id,
            "score": row["mood_score"],
            "created_at": row["created_at"],
        }
        for row in rows
    ]
    return {"mood_points": mood_points}
