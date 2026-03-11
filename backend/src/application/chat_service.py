from collections.abc import AsyncGenerator
from typing import Any

from google.adk.runners import Runner
from google.genai import types

from ..domain.message import Message, Role
from ..domain.search_result import SearchResult
from ..infrastructure.adk_agent import APP_NAME, runner, session_service


async def send_message(
    content: str, session_id: str
) -> AsyncGenerator[dict[str, Any], None]:
    """ユーザーメッセージを送信し、SSEイベントをyieldする。"""
    # セッションが存在しない場合は新規作成
    existing = await session_service.get_session(
        app_name=APP_NAME, user_id="default", session_id=session_id
    )
    if existing is None:
        await session_service.create_session(
            app_name=APP_NAME, user_id="default", session_id=session_id
        )

    new_message = types.Content(
        role="user",
        parts=[types.Part(text=content)],
    )

    full_text = ""
    sources: list[SearchResult] = []

    try:
        async for event in runner.run_async(
            user_id="default",
            session_id=session_id,
            new_message=new_message,
        ):
            if not event.is_final_response():
                # ストリーミングチャンク
                for part in (event.content.parts if event.content else []):
                    if part.text:
                        full_text += part.text
                        yield {"type": "chunk", "text": part.text}
            else:
                # 最終レスポンス: grounding metadata から検索ソースを抽出
                if event.content:
                    for part in (event.content.parts or []):
                        if part.text:
                            full_text += part.text
                            yield {"type": "chunk", "text": part.text}

                # grounding metadata (Google Search citations)
                metadata = getattr(event, "grounding_metadata", None)
                if metadata:
                    for chunk in (getattr(metadata, "grounding_chunks", None) or []):
                        web = getattr(chunk, "web", None)
                        if web:
                            sources.append(
                                SearchResult(
                                    url=web.uri or "",
                                    title=web.title or "",
                                    snippet="",
                                )
                            )

    except Exception as exc:
        yield {"type": "error", "message": f"AIサービスに接続できませんでした: {exc}"}
        return

    if sources:
        yield {
            "type": "sources",
            "items": [
                {"url": s.url, "title": s.title, "snippet": s.snippet}
                for s in sources[:5]
            ],
        }

    import uuid
    message_id = str(uuid.uuid4())
    yield {"type": "done", "message_id": message_id}
