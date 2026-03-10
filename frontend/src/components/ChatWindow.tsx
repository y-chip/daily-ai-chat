import { useEffect, useRef, useState } from "react";
import { SearchResultItem, clearSession, sendMessage } from "../services/chat_api";
import MessageInput from "./MessageInput";
import MessageList, { MessageEntry } from "./MessageList";

export default function ChatWindow() {
  const [messages, setMessages] = useState<MessageEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (content: string) => {
    setError(null);
    const userMsg: MessageEntry = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };
    const assistantId = crypto.randomUUID();
    const assistantMsg: MessageEntry = {
      id: assistantId,
      role: "assistant",
      content: "",
      sources: [],
      isStreaming: true,
    };

    setMessages((prev: MessageEntry[]) => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);

    await sendMessage(content, {
      onChunk: (text: string) => {
        setMessages((prev: MessageEntry[]) =>
          prev.map((m: MessageEntry) =>
            m.id === assistantId ? { ...m, content: m.content + text } : m
          )
        );
      },
      onSources: (sources: SearchResultItem[]) => {
        setMessages((prev: MessageEntry[]) =>
          prev.map((m: MessageEntry) => (m.id === assistantId ? { ...m, sources } : m))
        );
      },
      onDone: () => {
        setMessages((prev: MessageEntry[]) =>
          prev.map((m: MessageEntry) =>
            m.id === assistantId ? { ...m, isStreaming: false } : m
          )
        );
        setIsStreaming(false);
      },
      onError: (message: string) => {
        setMessages((prev: MessageEntry[]) => prev.filter((m: MessageEntry) => m.id !== assistantId));
        setError(message);
        setIsStreaming(false);
      },
    });
  };

  const handleReset = async () => {
    await clearSession();
    setMessages([]);
    setError(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <header
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid #e0e0e0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontWeight: "bold", fontSize: "16px" }}>AIチャット</span>
        <button
          onClick={handleReset}
          disabled={isStreaming}
          style={{ fontSize: "12px", padding: "4px 10px", cursor: "pointer" }}
        >
          会話をリセット
        </button>
      </header>

      <MessageList messages={messages} />
      <div ref={bottomRef} />

      {isStreaming && (
        <div style={{ padding: "4px 16px", fontSize: "12px", color: "#999" }}>
          回答を生成中...
        </div>
      )}

      {error && (
        <div
          style={{
            margin: "8px 16px",
            padding: "8px 12px",
            background: "#fff0f0",
            color: "#c00",
            borderRadius: "4px",
            fontSize: "13px",
          }}
        >
          {error}
        </div>
      )}

      <MessageInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}
