import { useCallback } from "react";
import { useWebSocket } from "./hooks/useWebSocket";
import { useAudioCapture } from "./hooks/useAudioCapture";
import { useAudioPlayback } from "./hooks/useAudioPlayback";
import { VoiceButton } from "./components/VoiceButton";
import { StatusIndicator } from "./components/StatusIndicator";
import { TranscriptPanel } from "./components/TranscriptPanel";
import { useVoiceAgentStore } from "./store";

function App() {
  const { enqueue, flush } = useAudioPlayback();
  const error = useVoiceAgentStore((s) => s.error);

  const handleBinaryMessage = useCallback(
    (data: ArrayBuffer) => {
      enqueue(data);
    },
    [enqueue]
  );

  const { sendJson, sendBinary } = useWebSocket(handleBinaryMessage);

  const handlePCMChunk = useCallback(
    (data: ArrayBuffer) => {
      sendBinary(data);
    },
    [sendBinary]
  );

  const { isCapturing, permissionDenied, start, stop } =
    useAudioCapture(handlePCMChunk);

  const handleToggle = useCallback(async () => {
    if (isCapturing) {
      sendJson({ type: "control", action: "stop" });
      stop();
      flush();
    } else {
      sendJson({ type: "control", action: "start" });
      await start();
    }
  }, [isCapturing, sendJson, start, stop, flush]);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-deep)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-body)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient background blobs — decorative only */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(240,160,48,0.045) 0%, transparent 65%)",
          top: -260,
          right: -180,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 560,
          height: 560,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(75,142,240,0.05) 0%, transparent 65%)",
          bottom: -140,
          left: -120,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header
        style={{
          padding: "14px 28px",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          background: "rgba(5,7,14,0.75)",
          position: "relative",
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background:
                "linear-gradient(135deg, var(--accent) 0%, #c07820 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              boxShadow: "0 4px 16px var(--accent-glow)",
              flexShrink: 0,
            }}
          >
            🎙
          </div>
          <div>
            <h1
              style={{
                fontSize: 17,
                fontWeight: 700,
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                letterSpacing: "0.015em",
                margin: 0,
                lineHeight: 1.1,
              }}
            >
              Sarvam Voice Agent
            </h1>
            <p
              style={{
                fontSize: 10.5,
                color: "var(--text-secondary)",
                marginTop: 2,
                fontWeight: 500,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Insurance Policy Assistant
            </p>
          </div>
        </div>

        <StatusIndicator />
      </header>

      {/* ── Error bar ──────────────────────────────────────────────────── */}
      {(error || permissionDenied) && (
        <div
          style={{
            padding: "10px 28px",
            background: "var(--red-dim)",
            color: "#f87090",
            fontSize: 13,
            borderBottom: "1px solid rgba(240,64,96,0.18)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
            position: "relative",
            zIndex: 9,
          }}
        >
          <span style={{ fontSize: 15 }}>⚠</span>
          {permissionDenied
            ? "Microphone permission denied. Please allow microphone access in your browser settings."
            : error}
        </div>
      )}

      {/* ── Transcript ─────────────────────────────────────────────────── */}
      <TranscriptPanel />

      {/* ── Footer / Voice controls ────────────────────────────────────── */}
      <footer
        style={{
          padding: "22px 28px 26px",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          background: "rgba(5,7,14,0.75)",
          position: "relative",
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <VoiceButton isCapturing={isCapturing} onToggle={handleToggle} />
        <p
          style={{
            fontSize: 11.5,
            color: "var(--text-muted)",
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          {permissionDenied
            ? "Access denied"
            : isCapturing
            ? "Tap to stop"
            : "Tap to speak"}
        </p>
      </footer>

      {/* Global animation keyframes referenced by child components */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.85; }
        }
      `}</style>
    </div>
  );
}

export default App;
