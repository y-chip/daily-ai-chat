from fastapi import APIRouter, Header, HTTPException

from ....infrastructure.adk_agent import APP_NAME, session_service

router = APIRouter()


@router.delete("/session")
async def delete_session(x_session_id: str | None = Header(default=None)):
    if not x_session_id:
        raise HTTPException(status_code=404, detail="セッションIDが指定されていません")

    existing = await session_service.get_session(
        app_name=APP_NAME, user_id="default", session_id=x_session_id
    )
    if existing is None:
        raise HTTPException(status_code=404, detail="セッションが存在しません")

    await session_service.delete_session(
        app_name=APP_NAME, user_id="default", session_id=x_session_id
    )
    return {"message": "セッションをリセットしました"}
