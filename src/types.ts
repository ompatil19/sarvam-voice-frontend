export type AgentStatus =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "interruption_pending"
  | "cancelling";

export interface Source {
  policy: string;
  section: string;
}

export interface Message {
  id: string;
  role: "user" | "agent";
  text: string;
  sources?: Source[];
  timestamp: number;
  interrupted?: boolean; // true when the agent was cut off mid-response
}

// ── Server → Client messages ──────────────────────────────────────────────────

export interface StatusMessage {
  type: "status";
  state: AgentStatus;
  session_id?: string;
}

export interface UserTranscriptMessage {
  type: "user_transcript";
  text: string;
  language: string;
}

export interface AgentTranscriptMessage {
  type: "agent_transcript";
  text: string;
  sources: Source[];
  is_partial: boolean;
}

export interface AudioEndMessage {
  type: "audio_end";
}

export interface AudioPauseMessage {
  type: "audio_pause";
}

export interface AudioResumeMessage {
  type: "audio_resume";
}

export interface InterruptAckMessage {
  type: "interrupt_ack";
  interrupted_text: string;
  is_correction: boolean;
}

export interface ErrorMessage {
  type: "error";
  message: string;
  recoverable: boolean;
}

export type ServerMessage =
  | StatusMessage
  | UserTranscriptMessage
  | AgentTranscriptMessage
  | AudioEndMessage
  | AudioPauseMessage
  | AudioResumeMessage
  | InterruptAckMessage
  | ErrorMessage;

// ── Client → Server messages ──────────────────────────────────────────────────

export interface ControlMessage {
  type: "control";
  action: "start" | "stop" | "config";
  config?: Record<string, unknown>;
}
