import os

from google.adk.agents import LlmAgent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.tools import google_search

APP_NAME = "daily-ai-chat"

session_service = InMemorySessionService()

agent = LlmAgent(
    name="chat_agent",
    model="gemini-2.5-flash",
    tools=[google_search],
    instruction=(
        "あなたは日常生活をサポートするAIアシスタントです。"
        "ユーザーの質問に対してウェブ検索を行い、最新の情報をもとに回答してください。"
        "回答は日本語で、簡潔かつ正確に答えてください。"
    ),
)

runner = Runner(
    agent=agent,
    app_name=APP_NAME,
    session_service=session_service,
)
