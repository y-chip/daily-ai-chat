import { KeyboardEvent, useState } from "react";

interface Props {
  onSend: (content: string) => void;
  disabled: boolean;
}

const MAX_CHARS = 500;

export default function MessageInput({ onSend, disabled }: Props) {
  const [text, setText] = useState("");
  const isOver = text.length > MAX_CHARS;

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isOver || disabled) return;
    onSend(trimmed);
    setText("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ padding: "12px", borderTop: "1px solid #e0e0e0" }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="質問を入力してください（Enterで送信）"
        rows={3}
        style={{
          width: "100%",
          resize: "none",
          boxSizing: "border-box",
          padding: "8px",
          borderColor: isOver ? "red" : "#ccc",
          borderRadius: "4px",
          fontSize: "14px",
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
        <span style={{ fontSize: "12px", color: isOver ? "red" : "#999" }}>
          {text.length} / {MAX_CHARS}
          {isOver && "  文字数制限を超えています"}
        </span>
        <button
          onClick={handleSend}
          disabled={disabled || isOver || !text.trim()}
          style={{ padding: "6px 16px", cursor: "pointer" }}
        >
          送信
        </button>
      </div>
    </div>
  );
}
