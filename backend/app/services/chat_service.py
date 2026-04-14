from __future__ import annotations

from datetime import datetime, timezone

from app.clients.claude_client import complete
from app.core.config import DATA_DIR
from app.core.pricing import append_usage_log
from app.db.database import get_conversation_messages, save_message
from app.services.mood_service import score_user_message

SYSTEM_PROMPT = """
You are the brain of an emotionally-aware chat.
Your job is to respond warmly, naturally, and briefly.
Be active: help the user talk about how they feel.

Rules:
- Be empathetic, calm, and human.
- Keep responses concise.
- Ask at most one gentle follow-up question.
- Encourage emotional expression in a natural way.
- Do not sound extreme or robotic.
"""


def _build_prompt(conversation_id: str) -> str:
    history = get_conversation_messages(conversation_id, limit=12)

    lines: list[str] = []
    for msg in history:
        role = "User" if msg["role"] == "user" else "Assistant"
        lines.append(f"{role}: {msg['content']}")

    lines.append("Assistant:")
    return "\n".join(lines)


def chat_once(
    *,
    conversation_id: str,
    user_message: str,
) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    mood_score = score_user_message(user_message)

    save_message(
        conversation_id=conversation_id,
        role="user",
        content=user_message,
        created_at=now,
        mood_score=mood_score,
    )

    prompt = _build_prompt(conversation_id)
    reply = complete(prompt=prompt, system=SYSTEM_PROMPT, max_tokens=300)

    save_message(
        conversation_id=conversation_id,
        role="assistant",
        content=reply.text,
        created_at=datetime.now(timezone.utc).isoformat(),
    )

    append_usage_log(
        model=reply.model,
        input_tokens=reply.input_tokens,
        output_tokens=reply.output_tokens,
        log_path=DATA_DIR / "chat_usage.jsonl",
    )

    return {
        "conversation_id": conversation_id,
        "reply": reply.text,
        "model": reply.model,
        "input_tokens": reply.input_tokens,
        "output_tokens": reply.output_tokens,
        "mood_score": mood_score,
    }
