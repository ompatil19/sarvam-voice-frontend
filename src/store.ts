import { create } from "zustand";
import type { AgentStatus, Message } from "./types";

interface VoiceAgentState {
  status: AgentStatus;
  messages: Message[];
  sessionId: string | null;
  isConnected: boolean;
  error: string | null;

  // Interrupt toast
  interruptToast: { visible: boolean; text: string; isCorrection: boolean };

  setStatus: (status: AgentStatus) => void;
  addMessage: (message: Message) => void;
  markLastAgentInterrupted: () => void;
  setSessionId: (id: string | null) => void;
  setConnected: (connected: boolean) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
  showInterruptToast: (text: string, isCorrection: boolean) => void;
  hideInterruptToast: () => void;
}

export const useVoiceAgentStore = create<VoiceAgentState>((set) => ({
  status: "idle",
  messages: [],
  sessionId: null,
  isConnected: false,
  error: null,
  interruptToast: { visible: false, text: "", isCorrection: false },

  setStatus: (status) => set({ status }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  markLastAgentInterrupted: () =>
    set((state) => {
      const msgs = [...state.messages];
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === "agent") {
          msgs[i] = { ...msgs[i], interrupted: true };
          return { messages: msgs };
        }
      }
      return {};
    }),

  setSessionId: (sessionId) => set({ sessionId }),
  setConnected: (isConnected) => set({ isConnected }),
  setError: (error) => set({ error }),
  clearMessages: () => set({ messages: [] }),

  showInterruptToast: (text, isCorrection) =>
    set({ interruptToast: { visible: true, text, isCorrection } }),

  hideInterruptToast: () =>
    set((s) => ({ interruptToast: { ...s.interruptToast, visible: false } })),
}));
