import { useRef, useCallback, useState } from "react";

const SAMPLE_RATE = 16000;
const CHUNK_SIZE = 4096; // ~128ms of 16kHz 16-bit mono PCM

const WORKLET_PROCESSOR = `
class PCMProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = new Float32Array(0);
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    const samples = input[0];
    const combined = new Float32Array(this._buffer.length + samples.length);
    combined.set(this._buffer);
    combined.set(samples, this._buffer.length);
    this._buffer = combined;

    while (this._buffer.length >= ${CHUNK_SIZE / 2}) {
      const chunk = this._buffer.slice(0, ${CHUNK_SIZE / 2});
      this._buffer = this._buffer.slice(${CHUNK_SIZE / 2});

      const pcm16 = new Int16Array(chunk.length);
      for (let i = 0; i < chunk.length; i++) {
        const s = Math.max(-1, Math.min(1, chunk[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      this.port.postMessage(pcm16.buffer, [pcm16.buffer]);
    }

    return true;
  }
}

registerProcessor('pcm-processor', PCMProcessor);
`;

export function useAudioCapture(onPCMChunk: (data: ArrayBuffer) => void) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: SAMPLE_RATE,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;

      const ctx = new AudioContext({ sampleRate: SAMPLE_RATE });
      contextRef.current = ctx;

      const blob = new Blob([WORKLET_PROCESSOR], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);

      const source = ctx.createMediaStreamSource(stream);
      const workletNode = new AudioWorkletNode(ctx, "pcm-processor");
      workletNodeRef.current = workletNode;

      workletNode.port.onmessage = (e: MessageEvent<ArrayBuffer>) => {
        onPCMChunk(e.data);
      };

      source.connect(workletNode);
      workletNode.connect(ctx.destination);

      setIsCapturing(true);
      setPermissionDenied(false);
    } catch (err) {
      console.error("[Audio] Failed to start capture:", err);
      if (
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")
      ) {
        setPermissionDenied(true);
      }
    }
  }, [onPCMChunk]);

  const stop = useCallback(() => {
    workletNodeRef.current?.disconnect();
    workletNodeRef.current = null;

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    contextRef.current?.close();
    contextRef.current = null;

    setIsCapturing(false);
  }, []);

  return { isCapturing, permissionDenied, start, stop };
}
