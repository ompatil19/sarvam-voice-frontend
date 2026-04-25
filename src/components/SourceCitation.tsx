import type { Source } from "../types";

interface Props {
  sources: Source[];
}

export function SourceCitation({ sources }: Props) {
  if (!sources.length) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
      {sources.map((src, i) => (
        <span
          key={i}
          style={{
            fontSize: 11,
            padding: "3px 8px",
            borderRadius: 10,
            background: "#374151",
            color: "#9ca3af",
            border: "1px solid #4b5563",
          }}
        >
          {src.policy} — {src.section}
        </span>
      ))}
    </div>
  );
}
