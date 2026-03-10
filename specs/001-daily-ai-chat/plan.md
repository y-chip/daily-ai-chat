# Implementation Plan: 日常生活AIチャット

**Branch**: `001-daily-ai-chat` | **Date**: 2026-03-11 | **Spec**: [spec.md](spec.md)

## Summary

セッションベースのAIチャット。Google ADKのエージェントフレームワークでGemini 2.5 FlashとGoogle Searchを統合し、FastAPIのSSEストリーミングで回答を返す。会話文脈はADKの`InMemorySessionService`で管理し、ブラウザを閉じるとリセットされる。

## Technical Context

**Language/Version**: Python 3.12（バックエンド）、TypeScript 5.x（フロントエンド）
**Primary Dependencies**: FastAPI, google-adk>=1.26.0, React 18, Vite
**Storage**: ADK InMemorySessionService（永続化なし）
**Testing**: pytest（バックエンド）、Vitest（フロントエンド）
**Target Platform**: Webブラウザ（モダン環境）
**Project Type**: Webアプリケーション（SPA + REST API）
**Performance Goals**: 回答の初文字表示まで5秒以内、全回答表示30秒以内
**Constraints**: シングルユーザー、セッション単位のみ状態保持
**Scale/Scope**: 1ユーザー、1画面、3APIエンドポイント、1Agent、1Tool

## Constitution Check

*GATE: Phase 0前に確認。Phase 1設計後に再確認。*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. RESTful API設計 | ✅ 適合 | POST /api/messages, GET /api/messages, DELETE /api/session |
| II. ドメイン駆動設計 | ✅ 適合 | Domain/Application/Infrastructure/Interfaceの4層構成 |
| III. ドキュメント簡潔性 | ✅ 適合 | 日本語・箇条書き中心 |
| IV. コードシンプル性 | ✅ 適合 | ADKでAI+検索を1パッケージに統合し、インフラ層を簡素化 |
| V. システム定量化 | ✅ 適合 | 画面1・API3・Agent1・Tool1 |

**違反なし。**

## Project Structure

### Documentation (this feature)

```text
specs/001-daily-ai-chat/
├── plan.md         # このファイル
├── research.md     # Phase 0 output
├── data-model.md   # Phase 1 output
├── quickstart.md   # Phase 1 output
├── contracts/      # Phase 1 output
└── tasks.md        # /speckit.tasks で生成
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── domain/
│   │   ├── message.py          # Messageエンティティ
│   │   └── search_result.py    # SearchResult値オブジェクト
│   ├── application/
│   │   └── chat_service.py     # ChatService（ADKエージェント呼び出し調整）
│   ├── infrastructure/
│   │   └── adk_agent.py        # ADK Agent（Gemini + Google Search統合）
│   └── interface/
│       └── api/
│           ├── main.py
│           └── routes/
│               ├── messages.py   # POST/GET /api/messages
│               └── session.py    # DELETE /api/session
└── tests/
    ├── unit/
    └── integration/

frontend/
├── src/
│   ├── components/
│   │   ├── ChatWindow.tsx     # チャットUI全体
│   │   ├── MessageList.tsx    # メッセージ一覧
│   │   ├── MessageInput.tsx   # 入力フォーム
│   │   └── SearchSources.tsx  # 参照リンク表示
│   ├── services/
│   │   └── chat_api.ts       # API通信・SSE処理
│   └── App.tsx
└── tests/
```

**Structure Decision**: Webアプリケーション構成（backend + frontend分離）。ADKのInMemorySessionServiceでセッション管理を統一。`anthropic_adapter.py`と`tavily_adapter.py`は不要になり`adk_agent.py`1ファイルに統合。

## システムコンポーネント一覧

### 画面（Screens）

| ID | 画面名 | 説明 |
|----|--------|------|
| S001 | チャット画面 | メッセージ入力・AI回答表示・参照リンク表示 |

### API

| ID | メソッド | エンドポイント | 説明 |
|----|----------|----------------|------|
| A001 | POST | /api/messages | メッセージ送信・SSEストリーミングで回答返却 |
| A002 | GET | /api/messages | セッション内メッセージ一覧取得 |
| A003 | DELETE | /api/session | セッションリセット |

### Batch

*（本機能はバッチ処理なし）*

### Agent

| ID | Agent名 | 役割 |
|----|---------|------|
| AG001 | ChatAgent | Google Search + Geminiを使い日常生活の質問に回答（ADK LlmAgent） |

### Tool

| ID | Tool名 | 説明 |
|----|--------|------|
| TL001 | Google Search（ADK組み込み） | ウェブ検索。ADK`google_search`ツール経由 |
