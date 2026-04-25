import { useRef, useCallback } from "react";

const FADE_STEPS = 10;

export function useAudioPlayback() {
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const queueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);
  const nextStartTimeRef = useRef(0);
  const pausedRef = useRef(false);

  const getContext = useCallback(() => {
    if (!contextRef.current || contextRef.current.state === "closed") {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      contextRef.current = ctx;
      gainRef.current = gain;
    }
    if (contextRef.current.state === "suspended") {
      contextRef.current.resume();
    }
    return { ctx: contextRef.current, gain: gainRef.current! };
  }, []);

  const playNext = useCallback(() => {
    const ctx = contextRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain || queueRef.current.length === 0 || pausedRef.current) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const buffer = queueRef.current.shift()!;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);

    const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    source.onended = () => {
      if (!pausedRef.current && queueRef.current.length > 0) {
        playNext();
      } else {
        isPlayingRef.current = false;
      }
    };
  }, []);

  const enqueue = useCallback(
    async (audioData: ArrayBuffer) => {
      const { ctx } = getContext();
      try {
        const decoded = await ctx.decodeAudioData(audioData.slice(0));
        queueRef.current.push(decoded);

        if (!isPlayingRef.current && !pausedRef.current) {
          playNext();
        }
      } catch (err) {
        console.error("[Playback] Failed to decode audio:", err);
      }
    },
    [getContext, playNext]
  );

  /** Soft-fade audio to silence over fadeMs, then stop queuing. */
  const pause = useCallback(
    (fadeMs = 150) => {
      pausedRef.current = true;
      const gain = gainRef.current;
      const ctx = contextRef.current;
      if (!gain || !ctx) return;

      const now = ctx.currentTime;
      const fadeS = fadeMs / 1000;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + fadeS);

      // After fade, stop scheduling new buffers
      setTimeout(() => {
        isPlayingRef.current = false;
      }, fadeMs + 50);
    },
    []
  );

  /** Restore gain and resume playback from buffered audio. */
  const resume = useCallback(() => {
    pausedRef.current = false;
    const gain = gainRef.current;
    const ctx = contextRef.current;
    if (!gain || !ctx) return;

    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.05);

    if (!isPlayingRef.current && queueRef.current.length > 0) {
      playNext();
    }
  }, [playNext]);

  /** Clear audio queue (used on interrupt_ack or session stop). */
  const flush = useCallback(() => {
    queueRef.current = [];
    nextStartTimeRef.current = 0;
    isPlayingRef.current = false;
    pausedRef.current = false;
    const gain = gainRef.current;
    const ctx = contextRef.current;
    if (gain && ctx) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(1, ctx.currentTime);
    }
  }, []);

  return { enqueue, pause, resume, flush };
}
