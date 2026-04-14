"""Thin wrapper around Anthropic Messages API."""

from __future__ import annotations

import os
from dataclasses import dataclass

import anthropic
from anthropic import Anthropic


@dataclass(frozen=True)
class ClaudeReply:
    text: str
    model: str
    input_tokens: int
    output_tokens: int


def complete(
    prompt: str,
    *,
    model: str | None = None,
    max_tokens: int = 1024,
    system: str | None = None,
) -> ClaudeReply:
    api_key = (os.environ.get("ANTHROPIC_API_KEY") or "").strip()
    if not api_key:
        raise RuntimeError(
            "Missing ANTHROPIC_API_KEY. Set it in the environment (do not commit keys)."
        )

    client = Anthropic(api_key=api_key)
    resolved_model = (model or os.environ.get("CLAUDE_MODEL") or "").strip() or (
        "claude-sonnet-4-20250514"
    )

    create_kwargs: dict = dict(
        model=resolved_model,
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": prompt}],
    )
    if system:
        create_kwargs["system"] = system

    try:
        msg = client.messages.create(**create_kwargs)
    except anthropic.AuthenticationError as exc:
        raise SystemExit(f"Authentication failed - check your API key.\n{exc}") from exc
    except anthropic.PermissionDeniedError as exc:
        raise SystemExit(
            f"Permission denied - your key may lack access to this model.\n{exc}"
        ) from exc
    except anthropic.RateLimitError as exc:
        raise SystemExit(f"Rate limit exceeded - wait and retry.\n{exc}") from exc
    except anthropic.BadRequestError as exc:
        raise SystemExit(f"Bad request - check your prompt or model id.\n{exc}") from exc
    except anthropic.APIConnectionError as exc:
        raise SystemExit(f"Connection error - check your internet connection.\n{exc}") from exc
    except anthropic.APIStatusError as exc:
        raise SystemExit(f"Anthropic API error {exc.status_code}: {exc.message}") from exc

    parts: list[str] = []
    for block in msg.content:
        if hasattr(block, "text"):
            parts.append(block.text)

    usage = msg.usage
    return ClaudeReply(
        text="".join(parts),
        model=msg.model,
        input_tokens=int(usage.input_tokens),
        output_tokens=int(usage.output_tokens),
    )
