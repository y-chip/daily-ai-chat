<!--
Sync Impact Report
==================
Version change: (template) → 1.0.0 (初版制定)
Modified principles: N/A (新規作成)
Added sections:
  - コア原則（5原則）
  - システムコンポーネント一覧
  - 開発ワークフロー
  - Governance
Removed sections: N/A（テンプレートのプレースホルダーを置換）
Templates requiring updates:
  ✅ .specify/memory/constitution.md — 更新済み
  ✅ .specify/templates/plan-template.md — Constitution Checkはランタイム参照のため変更不要
  ✅ .specify/templates/spec-template.md — 変更不要
  ✅ .specify/templates/tasks-template.md — 変更不要
Follow-up TODOs:
  - システムコンポーネント一覧の各項目は機能開発時に随時更新すること
-->

# AIチャット 憲章

## コア原則

### I. RESTful API設計

- APIはRESTful原則に従う（リソース指向URL・適切なHTTPメソッド・ステータスコード）
- エンドポイントはリソース名で命名（動詞は不可）
- レスポンスはJSON形式を標準とする

**理由**: 一貫したAPI設計により、クライアントとの契約を明確化し保守性を高める。

### II. ドメイン駆動設計（DDD）

- ビジネスドメインを中心にコードを構造化する
- レイヤー構成: Domain → Application → Infrastructure → Interface
- ドメインロジックはドメイン層に集約し、インフラ依存を排除する

**理由**: ビジネスルールを明確に分離し、変更に強いアーキテクチャを維持する。

### III. ドキュメント簡潔性（最重要）

- すべてのドキュメントは**日本語**で記載すること
- 文章は短く、箇条書きを優先する
- 1文は50字以内を目安にする
- 読み手が5分以内で理解できる量に収める

**理由**: ドキュメントの価値は読まれることにある。長い文書は読まれない。

### IV. コードシンプル性

- 関数は単一責任を持つ（1関数 = 1目的）
- 変数・関数名は意図が明確なものにする
- 不必要な抽象化・早すぎる最適化を避ける
- YAGNIを徹底する（今必要なものだけ実装する）

**理由**: シンプルなコードは読みやすく、バグが少なく、変更が容易。

### V. システム定量化

- 画面・API・Batch・Agent・Toolの一覧を常に最新に保つ
- 各コンポーネントは「システムコンポーネント一覧」セクションで管理する
- 新規追加・変更・削除時は一覧を即時更新する

**理由**: システム全体を定量的に把握することで、規模感・依存関係・影響範囲を明確化する。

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

*（現時点でバッチ処理なし）*

### Agent

| ID | Agent名 | 役割 |
|----|---------|------|
| AG001 | ChatAgent | ウェブ検索とClaude APIを組み合わせて回答を生成 |

### Tool

| ID | Tool名 | 説明 |
|----|--------|------|
| TL001 | Google Search（ADK組み込み） | ウェブ検索。ADK `google_search`ツール経由 |

## 開発ワークフロー

- 機能開発は `/speckit.specify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.implement` の順で実施する
- コードレビュー時は本憲章の原則への適合を確認する
- 新規コンポーネント追加時は「システムコンポーネント一覧」を更新する

## Governance

- 本憲章はすべての設計・実装判断の最上位ルールとする
- 原則に違反する場合は、計画書の「複雑性の記録」に理由を明記する
- 改訂はセマンティックバージョニングに従う
  - MAJOR: 原則の削除・根本的再定義
  - MINOR: 原則の追加・大幅な拡張
  - PATCH: 表現の修正・軽微な変更
- 改訂ごとに `Last Amended` 日付を更新する

**Version**: 1.0.0 | **Ratified**: 2026-03-11 | **Last Amended**: 2026-03-11
