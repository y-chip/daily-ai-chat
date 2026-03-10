import json
import uuid
from collections.abc import AsyncGenerator

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, field_validator
from sse_starlette.sse import EventSourceResponse

from ....application import chat_service
from ....infrastructure.adk_agent import APP_NAME, session_service

router = APIRouter()


class MessageRequest(BaseModel):
    content: str

    @field_validator("content")
    @classmethod
    def validate_content(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("メッセージを入力してください")
        if len(v) > 500:
            raise ValueError("メッセージは500文字以内にしてください")
        return v


def _resolve_session_id(x_session_id: str | None) -> str:
    return x_session_id or str(uuid.uuid4())


@router.post("/messages")
async def post_message(
    body: MessageRequest,
    x_session_id: str | None = Header(default=None),
):
    session_id = _resolve_session_id(x_session_id)

    async def event_generator() -> AsyncGenerator[dict, None]:
        async for event in chat_service.send_message(body.content, session_id):
            if event.get("type") == "error":
                yield {"event": "error", "data": json.dumps(event)}
                return
            if event.get("type") == "refusal":
                yield {
                    "event": "error",
                    "data": json.dumps(
                        {"type": "error", "message": "この質問には回答できません。"}
                    ),
                }
                return
            yield {"event": event["type"], "data": json.dumps(event)}

    return EventSourceResponse(event_generator())


@router.get("/messages")
async def get_messages(x_session_id: str | None = Header(default=None)):
    session_id = _resolve_session_id(x_session_id)
    session = await session_service.get_session(
        app_name=APP_NAME, user_id="default", session_id=session_id
    )
    if session is None:
        return {"messages": []}

    messages = []
    for event in session.events:
        if event.content and event.content.parts:
            role = event.content.role or "user"
            text = "".join(p.text for p in event.content.parts if p.text)
            if text:
                messages.append(
                    {
                        "id": str(uuid.uuid4()),
                        "role": role,
                        "content": text,
                        "created_at": event.timestamp.isoformat()
                        if hasattr(event, "timestamp")
                        else "",
                        "search_results": [],
                    }
                )

    return {"messages": messages}
