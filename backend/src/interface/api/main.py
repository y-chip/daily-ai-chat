import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timedelta

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import messages, session
from ...infrastructure.adk_agent import session_service, APP_NAME

load_dotenv()

SESSION_TTL_MINUTES = 30


async def _cleanup_expired_sessions() -> None:
    while True:
        await asyncio.sleep(60)
        cutoff = (datetime.utcnow() - timedelta(minutes=SESSION_TTL_MINUTES)).timestamp()
        sessions = await session_service.list_sessions(app_name=APP_NAME, user_id="default")
        for s in sessions.sessions:
            last = s.last_update_time
            if last and last < cutoff:
                await session_service.delete_session(
                    app_name=APP_NAME, user_id="default", session_id=s.id
                )


@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(_cleanup_expired_sessions())
    yield


app = FastAPI(title="Daily AI Chat", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(messages.router, prefix="/api")
app.include_router(session.router, prefix="/api")
