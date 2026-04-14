from __future__ import annotations

from fastapi import APIRouter

from app.db.database import get_conversation_messages
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import chat_once

router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"ok": True}


@router.get("/conversations/{conversation_id}/messages")
def conversation_messages(conversation_id: str) -> dict:
    return {"messages": get_conversation_messages(conversation_id)}


@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest) -> ChatResponse:
    result = chat_once(
        conversation_id=req.conversation_id,
        user_message=req.message,
    )
    return ChatResponse(**result)
