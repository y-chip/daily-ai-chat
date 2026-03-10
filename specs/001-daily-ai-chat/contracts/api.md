# API契約書: 日常生活AIチャット

**Date**: 2026-03-11 | **Base URL**: `http://localhost:8000`

## 共通仕様

- Content-Type: `application/json`（SSE時は `text/event-stream`）
- セッション識別: リクエストヘッダー `X-Session-Id: <UUID>`（初回は省略可。レスポンスヘッダーで返却）
- エラーレスポンス形式: `{"detail": "<エラーメッセージ>"}`

---

## A001: POST /api/messages

**説明**: ユーザーメッセージを送信し、AIの回答をSSEストリームで受信する。

### Request

```json
{
  "content": "今日の東京の天気は？"
}
```

| フィールド | 型 | 必須 | 制約 |
|------------|-----|------|------|
| content | string | ✅ | 1〜500文字 |

### Response（SSE ストリーム）

`Content-Type: text/event-stream`

```
event: chunk
data: {"type": "chunk", "text": "今日の"}

event: chunk
data: {"type": "chunk", "text": "東京は..."}

event: sources
data: {"type": "sources", "items": [{"url": "https://...", "title": "天気予報", "snippet": "東京の今日の天気は晴れ..."}]}

event: done
data: {"type": "done", "message_id": "uuid-xxx"}
```

### エラー

| HTTPステータス | 説明 |
|----------------|------|
| 400 | contentが空または500文字超 |
| 503 | 検索APIまたはAI APIが利用不可 |

---

## A002: GET /api/messages

**説明**: 現セッションのメッセージ一覧を取得する。

### Response

```json
{
  "messages": [
    {
      "id": "uuid-yyy",
      "role": "user",
      "content": "今日の東京の天気は？",
      "created_at": "2026-03-11T10:00:00Z",
      "search_results": []
    },
    {
      "id": "uuid-zzz",
      "role": "assistant",
      "content": "今日の東京は晴れです...",
      "created_at": "2026-03-11T10:00:05Z",
      "search_results": [
        {"url": "https://...", "title": "天気予報", "snippet": "晴れ、最高気温22度"}
      ]
    }
  ]
}
```

---

## A003: DELETE /api/session

**説明**: 現セッションの会話履歴を削除しリセットする。

### Response

```json
{"message": "セッションをリセットしました"}
```

| HTTPステータス | 説明 |
|----------------|------|
| 200 | リセット成功 |
| 404 | セッションが存在しない（すでに期限切れ） |
