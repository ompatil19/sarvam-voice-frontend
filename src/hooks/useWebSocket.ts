import { useEffect, useRef, useCallback } from "react";
import { useVoiceAgentStore } from "../store";
import type { ServerMessage, ControlMessage } from "../types";

const WS_URL = `ws://${window.location.hostname}:8000/ws/voice`;
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000];

export function useWebSocket(
  onBinaryMessage?: (data: ArrayBuffer) => void,
  onAudioPause?: () => void,
  onAudioResume?: () => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const {
    setStatus,
    setSessionId,
    setConnected,
    setError,
    addMessage,
    markLastAgentInterrupted,
    showInterruptToast,
  } = useVoiceAgentStore();

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      // Binary frame → audio chunk
      if (event.data instanceof ArrayBuffer || event.data instanceof Blob) {
        if (event.data instanceof Blob) {
          event.data.arrayBuffer().then((buf) => onBinaryMessage?.(buf));
        } else {
          onBinaryMessage?.(event.data);
        }
        return;
      }

      try {
        const msg: ServerMessage = JSON.parse(event.data);

        switch (msg.type) {
          case "status":
            setStatus(msg.state);
            if (msg.session_id) setSessionId(msg.session_id);
            break;

          case "user_transcript":
            addMessage({
              id: crypto.randomUUID(),
              role: "user",
              text: msg.text,
              timestamp: Date.now(),
            });
            break;

          case "agent_transcript":
            addMessage({
              id: crypto.randomUUID(),
              role: "agent",
              text: msg.text,
              sources: msg.sources,
              timestamp: Date.now(),
            });
            break;

          case "audio_pause":
            onAudioPause?.();
            break;

          case "audio_resume":
            onAudioResume?.();
            break;

          case "interrupt_ack":
            markLastAgentInterrupted();
            showInterruptToast(
              msg.interrupted_text,
              msg.is_correction
            );
            break;

          case "audio_end":
            break;

          case "error":
            setError(msg.message);
            console.error("[WS] Server error:", msg.message);
            break;
        }
      } catch (e) {
        console.error("[WS] Failed to parse message:", e);
      }
    },
    [
      setStatus,
      setSessionId,
      addMessage,
      markLastAgentInterrupted,
      showInterruptToast,
      setError,
      onBinaryMessage,
      onAudioPause,
      onAudioResume,
    ]
  );

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      console.log("[WS] Connected");
      setConnected(true);
      setError(null);
      reconnectAttempt.current = 0;
    };

    ws.onmessage = handleMessage;

    ws.onclose = () => {
      console.log("[WS] Disconnected");
      setConnected(false);
      wsRef.current = null;

      const delay =
        RECONNECT_DELAYS[
          Math.min(reconnectAttempt.current, RECONNECT_DELAYS.length - 1)
        ];
      console.log(
        `[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttempt.current + 1})`
      );
      reconnectTimer.current = setTimeout(() => {
        reconnectAttempt.current++;
        connect();
      }, delay);
    };

    ws.onerror = (err) => {
      console.error("[WS] Error:", err);
    };

    wsRef.current = ws;
  }, [handleMessage, setConnected, setError]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const sendJson = useCallback((msg: ControlMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const sendBinary = useCallback((data: ArrayBuffer) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    }
  }, []);

  return { sendJson, sendBinary, ws: wsRef };
}
