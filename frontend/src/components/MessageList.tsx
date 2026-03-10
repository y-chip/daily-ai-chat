import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SearchResultItem } from "../services/chat_api";
import SearchSources from "./SearchSources";

export interface MessageEntry {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SearchResultItem[];
  isStreaming?: boolean;
}

interface Props {
  messages: MessageEntry[];
}

export default function MessageList({ messages }: Props) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
      {messages.map((msg) => (
        <div
          key={msg.id}
          style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              maxWidth: "70%",
              padding: "10px 14px",
              borderRadius: "8px",
              background: msg.role === "user" ? "#0078d4" : "#f5f5f5",
              color: msg.role === "user" ? "#fff" : "#333",
            }}
          >
            {msg.role === "assistant" ? (
              <>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.content}
                </ReactMarkdown>
                {msg.sources && <SearchSources sources={msg.sources} />}
              </>
            ) : (
              <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
