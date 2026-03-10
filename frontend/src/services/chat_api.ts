const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const SESSION_KEY = "chat_session_id";

export function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function clearSessionId(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export interface SearchResultItem {
  url: string;
  title: string;
  snippet: string;
}

export interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  search_results: SearchResultItem[];
}

export interface StreamHandlers {
  onChunk: (text: string) => void;
  onSources: (sources: SearchResultItem[]) => void;
  onDone: (messageId: string) => void;
  onError: (message: string) => void;
}

export async function sendMessage(content: string, handlers: StreamHandlers): Promise<void> {
  const sessionId = getSessionId();
  const response = await fetch(`${API_BASE}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Id": sessionId,
    },
    body: JSON.stringify({ content }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: "エラーが発生しました" }));
    handlers.onError(err.detail ?? "エラーが発生しました");
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      try {
        const event = JSON.parse(jsonStr);
        if (event.type === "chunk") handlers.onChunk(event.text);
        else if (event.type === "sources") handlers.onSources(event.items);
        else if (event.type === "done") handlers.onDone(event.message_id);
        else if (event.type === "error") handlers.onError(event.message);
      } catch {
        // ignore malformed JSON
      }
    }
  }
}

export async function getMessages(): Promise<MessageItem[]> {
  const sessionId = getSessionId();
  const response = await fetch(`${API_BASE}/api/messages`, {
    headers: { "X-Session-Id": sessionId },
  });
  if (!response.ok) return [];
  const data = await response.json();
  return data.messages ?? [];
}

export async function clearSession(): Promise<void> {
  const sessionId = getSessionId();
  await fetch(`${API_BASE}/api/session`, {
    method: "DELETE",
    headers: { "X-Session-Id": sessionId },
  });
  clearSessionId();
}
