from __future__ import annotations

import json

from app.clients.claude_client import complete
from app.core.config import DATA_DIR
from app.core.pricing import append_usage_log

MOOD_SYSTEM_PROMPT = """
You analyze the emotional tone of a user's message.

Return ONLY valid JSON in this exact format:
{"score": number}

Rules:
- score must be a float between -1 and 1
- -1 = very bad / very negative emotional state
-  0 = neutral / mixed / unclear
-  1 = very good / very positive emotional state
- base the score only on the user's message
- do not add explanations
- do not add markdown
"""


def clamp_score(value: float) -> float:
    return max(-1.0, min(1.0, value))


def score_user_message(message: str) -> float:
    reply = complete(
        prompt=f"User message:\n{message}",
        system=MOOD_SYSTEM_PROMPT,
        max_tokens=60,
    )
    append_usage_log(
        model=reply.model,
        input_tokens=reply.input_tokens,
        output_tokens=reply.output_tokens,
        log_path=DATA_DIR / "mood_usage.jsonl",
    )

    try:
        data = json.loads(reply.text.strip())
        score = float(data["score"])
    except (ValueError, KeyError, json.JSONDecodeError) as exc:
        raise ValueError(f"Failed to parse mood score from model output: {reply.text}") from exc

    return round(clamp_score(score), 3)
