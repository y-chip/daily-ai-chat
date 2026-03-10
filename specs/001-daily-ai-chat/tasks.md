# Tasks: 日常生活AIチャット

**Input**: Design documents from `/specs/001-daily-ai-chat/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/ ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 並行実行可能（別ファイル・依存なし）
- **[Story]**: 対応するユーザーストーリー（US1, US2）

---

## Phase 1: Setup（プロジェクト初期化）

**Purpose**: ディレクトリ構造の作成と依存関係の初期化

- [x] T001 backendのディレクトリ構造を作成する（`backend/src/domain/`, `backend/src/application/`, `backend/src/infrastructure/`, `backend/src/interface/api/routes/`, `backend/tests/unit/`, `backend/tests/integration/`）
- [x] T002 `backend/requirements.txt`にFastAPI・google-adk>=1.26.0・uvicorn[standard]・sse-starlette・python-dotenvを追加し、`backend/pyproject.toml`でruffを設定する
- [x] T003 [P] `frontend/`にVite + React + TypeScript プロジェクトを初期化し、react-markdown・remark-gfmを追加する（`frontend/package.json`）
- [x] T004 [P] `backend/.env.example`と`frontend/.env.example`を作成し、`GOOGLE_API_KEY`プレースホルダーを記載する
- [x] T005 [P] `backend/`にruff設定（`pyproject.toml`の`[tool.ruff]`セクション）とPre-commitフックを追加する
- [x] T006 [P] `frontend/`にESLint・Prettier設定（`frontend/.eslintrc.json`・`frontend/.prettierrc`）を追加する

---

## Phase 2: Foundational（共通基盤）

**Purpose**: 全ユーザーストーリーが依存するコア基盤。このフェーズ完了前にUS実装は開始不可。

**⚠️ CRITICAL**: フェーズ2完了まで全ユーザーストーリーはブロック

- [x] T007 `backend/src/domain/message.py`にMessageエンティティを定義する（id, role, content, created_at, search_results フィールド。contentは500文字以内のバリデーション付き）
- [x] T008 [P] `backend/src/domain/search_result.py`にSearchResult値オブジェクトを定義する（url, title, snippet フィールド）
- [x] T009 `backend/src/infrastructure/adk_agent.py`にADK LlmAgent（model="gemini-2.5-flash"・tools=[google_search]）とInMemorySessionServiceを初期化する
- [x] T010 `backend/src/interface/api/main.py`にFastAPIアプリを作成し、CORSミドルウェア（localhost:5173を許可）とルーターを登録する
- [x] T011 [P] `frontend/src/App.tsx`にベースレイアウトを実装し、ChatWindowコンポーネントのマウントポイントを設定する
- [x] T012 [P] `frontend/src/services/chat_api.ts`にAPIベースURL定数とセッションID管理（sessionStorage）のスケルトンを実装する

**Checkpoint**: 基盤完成 — US1・US2の実装を開始可能

---

## Phase 3: User Story 1 - 質問して答えを得る（Priority: P1）🎯 MVP

**Goal**: ユーザーが質問を入力するとADKがGoogle Searchで検索しGeminiが回答する。ストリーミングで文字が逐次表示され、参照リンクが回答下に表示される。

**Independent Test**: 「今日の東京の天気は？」と入力し、30秒以内にストリーミング回答と参照URLが表示されることを確認する。

### Implementation for User Story 1

- [x] T013 [US1] `backend/src/application/chat_service.py`にChatService.send_message()を実装する（ADK runner.run_async()を呼び出し、SSEチャンクをyieldするジェネレーターを返す）
- [x] T014 [US1] `backend/src/interface/api/routes/messages.py`にPOST /api/messagesルートを実装する（X-Session-IdヘッダーでセッションIDを受け取り、SSEストリームをEventSourceResponseで返す）
- [x] T015 [P] [US1] `frontend/src/components/MessageInput.tsx`にテキスト入力フォームを実装する（500文字上限・送信ボタン・Enterキー送信・超過時エラー表示）
- [x] T016 [P] [US1] `frontend/src/components/SearchSources.tsx`に参照リンク一覧を実装する（title・URLをリンク表示。sources SSEイベント受信後に表示）
- [x] T017 [US1] `frontend/src/components/MessageList.tsx`にメッセージ一覧を実装する（react-markdown + remark-gfmでMarkdownレンダリング）
- [x] T018 [US1] `frontend/src/components/ChatWindow.tsx`にチャットUI全体を実装する（MessageList・MessageInput・SearchSourcesを統合）
- [x] T019 [US1] `frontend/src/services/chat_api.ts`にSSEストリームハンドラーを実装する（fetch + ReadableStream。chunk/sources/doneイベントを処理）
- [x] T020 [US1] `backend/src/application/chat_service.py`に検索API失敗時のエラーハンドリングを追加する（FR-006: 例外キャッチ → 503レスポンス返却、フォールバック回答なし）

**Checkpoint**: US1完了 — 単独で質問・検索・ストリーミング回答の動作を確認できる（MVP）

---

## Phase 4: User Story 2 - 会話の文脈を維持する（Priority: P2）

**Goal**: 前の発言を踏まえたフォローアップ質問に対応する。セッションを閉じると文脈がリセットされる。

**Independent Test**: 「東京の観光スポットを教えて」→「その中で子供連れにおすすめは？」と連続送信し、2回目の回答が前の文脈を参照していることを確認する。

### Implementation for User Story 2

- [x] T021 [US2] `backend/src/application/chat_service.py`のsend_message()をセッション対応に拡張する（ADK InMemorySessionServiceのsession_idをX-Session-Idヘッダーで受け取り、会話履歴を引き継ぐ）
- [x] T022 [US2] `backend/src/interface/api/routes/messages.py`にGET /api/messagesルートを実装する（セッション内の全メッセージをJSON返却）
- [x] T023 [US2] `backend/src/interface/api/routes/session.py`にDELETE /api/sessionルートを実装する（セッション削除・200レスポンス返却）
- [x] T024 [US2] `frontend/src/services/chat_api.ts`のsessionStorage管理を完成させる（初回アクセス時にUUID生成・以降は同一IDを使用。sendMessage/clearSessionにsession_idを付与）
- [x] T025 [US2] `frontend/src/components/ChatWindow.tsx`にセッションリセットボタンとメッセージ全履歴表示を追加する（DELETE /api/sessionを呼び出し、sessionStorageをクリアして画面をリセット）

**Checkpoint**: US2完了 — US1・US2が両方独立して動作する

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: 複数のユーザーストーリーに横断する品質向上

- [x] T026 [P] `backend/src/interface/api/routes/messages.py`に有害コンテンツ拒否ハンドリングを追加する（FR-005: ADKがrefusalを返した場合に400レスポンスとメッセージを返す）
- [x] T027 [P] `frontend/src/components/ChatWindow.tsx`にストリーミング中のローディングインジケーターを追加する（テキスト生成中はスピナー表示）
- [x] T028 [P] `backend/src/interface/api/main.py`に30分TTLセッション削除のバックグラウンドタスクを追加する（FastAPI lifespan + asyncio.create_task）
- [x] T029 `quickstart.md`の手順に従ってエンドツーエンドの動作検証を実行する

---

## Dependencies & Execution Order

### フェーズ依存関係

- **Setup (Phase 1)**: 依存なし — 即開始可能
- **Foundational (Phase 2)**: Phase 1完了後 — 全USをブロック
- **US1 (Phase 3)**: Phase 2完了後 — 他USと並行実行可
- **US2 (Phase 4)**: Phase 2完了後 — US1と並行実行可（独立）
- **Polish (Phase 5)**: US1・US2完了後

### ユーザーストーリー依存関係

- **US1 (P1)**: Foundational完了後に独立開始可
- **US2 (P2)**: Foundational完了後に独立開始可（US1と並行可）

### 各ストーリー内の順序

- ドメインモデル → インフラ/サービス → API → フロントエンド

---

## Parallel Example: User Story 1

```bash
# 並行実行可能なタスク（Phase 3内）:
Task: "T015 MessageInputコンポーネント in frontend/src/components/MessageInput.tsx"
Task: "T016 SearchSourcesコンポーネント in frontend/src/components/SearchSources.tsx"
# ↑ T013完了後に上記2つは並行実行可能

# その後:
Task: "T017 MessageList (react-markdown) in frontend/src/components/MessageList.tsx"
Task: "T018 ChatWindow（統合） in frontend/src/components/ChatWindow.tsx"
Task: "T019 SSEストリームハンドラー in frontend/src/services/chat_api.ts"
```

---

## Implementation Strategy

### MVP First（US1のみ）

1. Phase 1: Setup完了
2. Phase 2: Foundational完了（USブロック解除）
3. Phase 3: US1完了
4. **STOP & VALIDATE**: 質問→検索→ストリーミング回答の動作確認
5. デモ可能

### Incremental Delivery

1. Setup + Foundational → 基盤完成
2. US1追加 → 単独テスト → デモ（MVP）
3. US2追加 → 単独テスト → デモ（文脈保持）
4. Polish → 品質向上

---

## Notes

- **総タスク数**: 29
- **US1タスク数**: 8（T013–T020）
- **US2タスク数**: 5（T021–T025）
- **Setup**: 6（T001–T006）
- **Foundational**: 6（T007–T012）
- **Polish**: 4（T026–T029）
- テスト未要求のため、テストタスクは含まない
- [P]タスクは別ファイルへの書き込みのため並行実行安全
