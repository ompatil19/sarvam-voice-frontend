import { useVoiceAgentStore } from "../store";

interface Props {
  isCapturing: boolean;
  onToggle: () => void;
}

export function VoiceButton({ isCapturing, onToggle }: Props) {
  const status = useVoiceAgentStore((s) => s.status);
  const isConnected = useVoiceAgentStore((s) => s.isConnected);

  const getButtonStyle = () => {
    const base: React.CSSProperties = {
      width: 80,
      height: 80,
      borderRadius: "50%",
      border: "none",
      cursor: isConnected ? "pointer" : "not-allowed",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 28,
      transition: "all 0.3s ease",
      position: "relative",
      outline: "none",
    };

    if (!isConnected) {
      return { ...base, background: "#374151", color: "#6b7280" };
    }

    switch (status) {
      case "listening":
        return {
          ...base,
          background: "#059669",
          color: "#fff",
          boxShadow: "0 0 0 8px rgba(5,150,105,0.25)",
          animation: "pulse 1.5s ease-in-out infinite",
        };
      case "thinking":
        return {
          ...base,
          background: "#d97706",
          color: "#fff",
          animation: "pulse 0.8s ease-in-out infinite",
        };
      case "speaking":
        return {
          ...base,
          background: "#2563eb",
          color: "#fff",
          animation: "pulse 1s ease-in-out infinite",
        };
      default:
        return { ...base, background: "#4b5563", color: "#fff" };
    }
  };

  const getIcon = () => {
    if (!isConnected) return "⚡";
    if (isCapturing) {
      switch (status) {
        case "listening":
          return "🎙️";
        case "thinking":
          return "🧠";
        case "speaking":
          return "🔊";
        default:
          return "🎙️";
      }
    }
    return "🎤";
  };

  return (
    <button
      onClick={onToggle}
      disabled={!isConnected}
      style={getButtonStyle()}
      title={isCapturing ? "Stop" : "Start voice session"}
    >
      {getIcon()}
    </button>
  );
}
