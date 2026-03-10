# Research: 日常生活AIチャット

**Date**: 2026-03-11 | **Feature**: [spec.md](spec.md)

## バックエンドフレームワーク

**Decision**: FastAPI (Python 3.12)
**Rationale**: SSEのネイティブサポート（StreamingResponse）、非同期処理との相性、Google ADKとの統合が容易。
**Alternatives considered**: Express.js（Node.js）→ SSEに追加ミドルウェアが必要。

## AIエージェントフレームワーク

**Decision**: Google ADK (google-adk 1.26.0) + Gemini 2.5 Flash
**Rationale**: ADKはGoogle Searchツールをネイティブ提供し、検索とAI回答の統合がシンプル。`runner.run_async()`で`async for`ループによるSSEストリーミングが標準対応。
**Model**: `gemini-2.5-flash`（低レイテンシ・高コスパ。ADK公式推奨）
**Alternatives considered**: Anthropic SDK + Tavily → 2つの外部APIキーが必要で複雑。ADKは検索統合が1パッケージで完結する。

## ウェブ検索

**Decision**: ADK組み込みの`google_search`ツール
**Rationale**: 別途APIキー・パッケージ不要。`tools=[google_search]`をエージェントに渡すだけ。Gemini 2+モデルでのみ動作。
**制約**: `google_search`は他のツールと同一エージェントで併用不可（本機能では単独使用のため問題なし）。
**Alternatives considered**: Tavily API → 別途`TAVILY_API_KEY`が必要。ADKのネイティブツールで代替できる。

## フロントエンド

**Decision**: React 18 + Vite + react-markdown + remark-gfm
**Rationale**: FastAPI（別サーバー）を使うためNext.jsのSSR機能が不要。SSEはFetch API + ReadableStreamで実装。
**Alternatives considered**: Next.js → 過剰。Vue → エコシステム規模でReactに劣る。

## セッション管理

**Decision**: ADK `InMemorySessionService` + クライアント`sessionStorage`
**Rationale**: ADK標準のセッション管理を利用。セッションIDをクライアントの`sessionStorage`で保持することで、ブラウザを閉じるとリセットの仕様に合致する。
**Alternatives considered**: 手動dict管理 → ADKのSessionServiceを使うほうが会話履歴管理が統一される。

## ストリーミング実装

**Decision**: ADK `runner.run_async()` + FastAPI `StreamingResponse`（SSE）
**Rationale**: ADKのイベントループを`async for`で受け取り、SSEチャンクとしてyield。WebSocketは一方向ストリームには過剰。
**Pattern**:
- バックエンド: `async for event in runner.run_async(...)` → SSEチャンクをyield
- フロントエンド: `fetch` + `response.body.getReader()` でリアルタイム表示

## 必要なAPIキー

| キー | 用途 |
|------|------|
| `GOOGLE_API_KEY` | Gemini API + Google Search（1キーで両方対応） |
