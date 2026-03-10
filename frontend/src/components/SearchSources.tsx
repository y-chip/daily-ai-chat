import { SearchResultItem } from "../services/chat_api";

interface Props {
  sources: SearchResultItem[];
}

export default function SearchSources({ sources }: Props) {
  if (sources.length === 0) return null;

  return (
    <div style={{ marginTop: "8px", fontSize: "12px", color: "#666" }}>
      <strong>参考：</strong>
      <ul style={{ margin: "4px 0 0", paddingLeft: "16px" }}>
        {sources.map((s, i) => (
          <li key={i}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title || s.url}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
