import { useVoiceAgentStore } from "../store";
import type { AgentStatus } from "../types";

const STATUS_CONFIG: Record<
  AgentStatus,
  { label: string; color: string; bg: string; pulse?: boolean }
> = {
  idle:                 { label: "Ready",              color: "#6b7280", bg: "#1f2937" },
  listening:            { label: "Listening...",       color: "#10b981", bg: "#064e3b", pulse: true },
  thinking:             { label: "Thinking...",        color: "#f59e0b", bg: "#78350f", pulse: true },
  speaking:             { label: "Speaking...",        color: "#3b82f6", bg: "#1e3a5f", pulse: true },
  interruption_pending: { label: "Interrupted...",     color: "#f97316", bg: "#431407", pulse: true },
  cancelling:           { label: "Cancelling...",      color: "#ef4444", bg: "#450a0a", pulse: true },
};

export function StatusIndicator() {
  const status = useVoiceAgentStore((s) => s.status);
  const isConnected = useVoiceAgentStore((s) => s.isConnected);

  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 14px",
        borderRadius: 20,
        background: cfg.bg,
        transition: "background 0.3s ease",
      }}
    >
      <div
        style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          background: isConnected ? cfg.color : "#ef4444",
          transition: "background 0.3s ease",
          animation: isConnected && cfg.pulse ? "pulse 1.4s ease-in-out infinite" : undefined,
        }}
      />
      <span style={{ color: cfg.color, fontSize: 13, fontWeight: 500 }}>
        {isConnected ? cfg.label : "Disconnected"}
      </span>
    </div>
  );
}
