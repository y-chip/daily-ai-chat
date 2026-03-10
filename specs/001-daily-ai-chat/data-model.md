# Data Model: 日常生活AIチャット

**Date**: 2026-03-11 | **Feature**: [spec.md](spec.md)

## エンティティ

### Message（メッセージ）

会話中の1発言。ユーザーまたはAIのいずれか。

| フィールド | 型 | 説明 |
|------------|-----|------|
| id | UUID | 一意識別子 |
| role | Enum("user", "assistant") | 発言者 |
| content | str | 発言本文（Markdown） |
| created_at | datetime | 送信日時 |
| search_results | list[SearchResult] | 参照した検索結果（assistantのみ） |

**制約**:
- `content` は1文字以上500文字以下（userのみ）
- `search_results` はrole="assistant"の場合のみ非空になり得る
- セッション中のみ保持。アプリ終了で破棄される

### SearchResult（検索結果）値オブジェクト

AIが参照したウェブ情報。Messageに従属する。

| フィールド | 型 | 説明 |
|------------|-----|------|
| url | str | 参照元URL |
| title | str | ページタイトル |
| snippet | str | 関連抜粋テキスト |

**制約**:
- `url` は有効なHTTP/HTTPSのURL
- 1つのMessageに対し最大5件

## セッション

ADKの`InMemorySessionService`が管理する。アプリケーション層からは直接操作しない。

| フィールド | 型 | 説明 |
|------------|-----|------|
| session_id | UUID | セッション識別子（クライアントはsessionStorageに保持） |
| messages | list[Message] | 会話履歴（ADK内部で管理） |
| last_active_at | datetime | 最終操作日時（TTL管理用） |

**制約**:
- ADK `InMemorySessionService`でサーバーサイド管理（再起動で消える）
- 非アクティブ30分でTTL期限切れ

## 関係図

```
ADK Session（InMemorySessionService管理）
  └── Message[]
        ├── role: user | assistant
        └── SearchResult[]   ← assistantのみ（ADK google_searchツール経由）
```

## ステート遷移

```
[新規接続]
    ↓ ADK session_id発行
[会話中]
    ↓ ADK runner.run_async()でメッセージ処理
[セッション終了] ← ブラウザを閉じる / 30分タイムアウト
```
