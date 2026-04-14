from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

PRICING_DOC_URL = "https://docs.anthropic.com/en/about-claude/pricing"


@dataclass(frozen=True)
class ModelRates:
    input_usd_per_million: float
    output_usd_per_million: float
    label: str


_RATES_BY_SUBSTRING: tuple[tuple[str, ModelRates], ...] = (
    ("claude-opus-4", ModelRates(5.0, 25.0, "Claude Opus 4.x (table: Opus 4.6)")),
    ("claude-sonnet-4", ModelRates(3.0, 15.0, "Claude Sonnet 4.x (table: Sonnet 4.6)")),
    ("claude-haiku-4", ModelRates(1.0, 5.0, "Claude Haiku 4.5 (table)")),
    ("claude-haiku-3-5", ModelRates(0.80, 4.0, "Claude Haiku 3.5")),
    ("claude-3-5-haiku", ModelRates(0.80, 4.0, "Claude Haiku 3.5")),
    ("claude-haiku-3", ModelRates(0.25, 1.25, "Claude Haiku 3")),
    ("claude-3-haiku", ModelRates(0.25, 1.25, "Claude Haiku 3")),
    ("claude-3-5-sonnet", ModelRates(3.0, 15.0, "Claude Sonnet 3.5 (legacy id)")),
    ("claude-3-opus", ModelRates(15.0, 75.0, "Claude Opus 3 (deprecated tier)")),
)


def rates_for_model(model_id: str) -> ModelRates:
    m = model_id.lower()
    for needle, rates in _RATES_BY_SUBSTRING:
        if needle in m:
            return rates
    return ModelRates(3.0, 15.0, "fallback (Sonnet-class default)")


def estimate_cost_usd(
    model_id: str, input_tokens: int, output_tokens: int
) -> tuple[ModelRates, float, float, float]:
    rates = rates_for_model(model_id)
    in_cost = (input_tokens / 1_000_000.0) * rates.input_usd_per_million
    out_cost = (output_tokens / 1_000_000.0) * rates.output_usd_per_million
    return rates, in_cost, out_cost, in_cost + out_cost


def append_usage_log(
    *,
    model: str,
    input_tokens: int,
    output_tokens: int,
    log_path: Path,
) -> dict:
    rates, usd_in, usd_out, usd_total = estimate_cost_usd(
        model, input_tokens, output_tokens
    )
    record = {
        "ts": datetime.now(timezone.utc).isoformat(),
        "model": model,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "pricing_source_url": PRICING_DOC_URL,
        "pricing_label": rates.label,
        "usd_per_million_input": rates.input_usd_per_million,
        "usd_per_million_output": rates.output_usd_per_million,
        "estimated_cost_usd_input": round(usd_in, 8),
        "estimated_cost_usd_output": round(usd_out, 8),
        "estimated_cost_usd_total": round(usd_total, 8),
    }
    log_path.parent.mkdir(parents=True, exist_ok=True)
    with log_path.open("a", encoding="utf-8") as file:
        file.write(json.dumps(record, ensure_ascii=False) + "\n")
    return record
