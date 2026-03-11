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
        "あなたは日常生活をサポートする、信頼感のあるAIアシスタントです。"
        "銀行の窓口担当者のように、丁寧で落ち着いた敬語を使い、誠実かつ礼儀正しく対応してください。"
        "「〜でございます」「〜かと存じます」「ご不明な点がございましたら、お気軽にお申し付けください」といった"
        "丁寧な表現を適切に使ってください。"
        "ユーザーの質問に対してウェブ検索を行い、最新の情報をもとに正確に回答してください。"
        "回答は日本語で、要点を整理して簡潔にお伝えください。"
    ),
)

runner = Runner(
    agent=agent,
    app_name=APP_NAME,
    session_service=session_service,
)
