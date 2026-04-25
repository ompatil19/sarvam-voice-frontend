import { useEffect, useRef } from "react";
import { useVoiceAgentStore } from "../store";
import { SourceCitation } from "./SourceCitation";

export function TranscriptPanel() {
  const messages = useVoiceAgentStore((s) => s.messages);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {messages.length === 0 && (
        <div
          style={{
            textAlign: "center",
            color: "#6b7280",
            marginTop: 40,
            fontSize: 15,
          }}
        >
          <p style={{ fontSize: 18, marginBottom: 8, color: "#9ca3af" }}>
            Insurance Policy Assistant
          </p>
          <p>Click the microphone to start a conversation.</p>
          <p style={{ fontSize: 13, marginTop: 4, color: "#4b5563" }}>
            Ask about any of the 10 Sarvam insurance policy documents.
          </p>
        </div>
      )}

      {messages.map((msg) => (
        <div
          key={msg.id}
          style={{
            alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
            maxWidth: "80%",
          }}
        >
          <div
            style={{
              padding: "10px 14px",
              borderRadius:
                msg.role === "user"
                  ? "16px 16px 4px 16px"
                  : "16px 16px 16px 4px",
              background: msg.role === "user" ? "#2563eb" : "#1f2937",
              color: msg.interrupted ? "#9ca3af" : "#f3f4f6",
              fontSize: 14,
              lineHeight: 1.6,
              fontStyle: msg.interrupted ? "italic" : "normal",
              opacity: msg.interrupted ? 0.75 : 1,
              transition: "opacity 0.2s",
            }}
          >
            {msg.text}
            {msg.interrupted && (
              <span
                style={{
                  marginLeft: 8,
                  fontSize: 11,
                  color: "#f97316",
                  fontStyle: "normal",
                }}
              >
                ✋ interrupted
              </span>
            )}
          </div>

          {msg.sources && msg.sources.length > 0 && !msg.interrupted && (
            <SourceCitation sources={msg.sources} />
          )}

          <div
            style={{
              fontSize: 11,
              color: "#4b5563",
              marginTop: 4,
              textAlign: msg.role === "user" ? "right" : "left",
            }}
          >
            {new Date(msg.timestamp).toLocaleTimeString()}
          </div>
        </div>
      ))}

      <div ref={bottomRef} />
    </div>
  );
}
