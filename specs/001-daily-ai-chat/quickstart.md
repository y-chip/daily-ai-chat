# クイックスタート: 日常生活AIチャット

## 前提条件

- Python 3.12+
- Node.js 20+
- APIキー: `GOOGLE_API_KEY`（Gemini API + Google Search共用）

## セットアップ

### バックエンド

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# .env に GOOGLE_API_KEY を設定

uvicorn src.interface.api.main:app --reload --port 8000
```

### フロントエンド

```bash
cd frontend
npm install
npm run dev  # http://localhost:5173
```

## 主要ファイル

| ファイル | 役割 |
|---------|------|
| `backend/src/application/chat_service.py` | ADKエージェント呼び出しの調整 |
| `backend/src/infrastructure/adk_agent.py` | ADK LlmAgent（Gemini 2.5 Flash + Google Search） |
| `backend/src/interface/api/routes/messages.py` | POST/GET /api/messages（SSEストリーミング） |
| `frontend/src/services/chat_api.ts` | SSE受信・API通信 |
| `frontend/src/components/ChatWindow.tsx` | メインUIコンポーネント |

## テスト実行

```bash
# バックエンド
cd backend && pytest

# フロントエンド
cd frontend && npm run test
```
