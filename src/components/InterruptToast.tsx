import { useEffect } from "react";
import { useVoiceAgentStore } from "../store";

const AUTO_DISMISS_MS = 2200;

export function InterruptToast() {
  const { interruptToast, hideInterruptToast } = useVoiceAgentStore();

  useEffect(() => {
    if (!interruptToast.visible) return;
    const timer = setTimeout(hideInterruptToast, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [interruptToast.visible, hideInterruptToast]);

  if (!interruptToast.visible) return null;

  const label = interruptToast.isCorrection ? "Correcting..." : "Interrupted";

  return (
    <div
      style={{
        position: "fixed",
        top: 64,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#1c1917",
        border: "1px solid #44403c",
        color: "#f97316",
        fontSize: 13,
        fontWeight: 500,
        padding: "8px 18px",
        borderRadius: 20,
        display: "flex",
        alignItems: "center",
        gap: 8,
        zIndex: 100,
        boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
        animation: "toast-in 0.2s ease",
      }}
    >
      <span style={{ fontSize: 16 }}>✋</span>
      {label}
    </div>
  );
}
