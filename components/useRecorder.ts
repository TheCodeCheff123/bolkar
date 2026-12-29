"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export const MAX_SECONDS = 28; // Saaras takes clips of up to 30 seconds

/** Records one answer. Writes the voice level (0 to 1) to --level on the page, for the rising wall. */
export function useRecorder(onDone: (clip: Blob, seconds: number) => void) {
  const [recording, setRecording] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  const openMic = useCallback(async () => {
    if (stream.current?.getTracks().every((t) => t.readyState === "live")) return stream.current;
    stream.current = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    return stream.current;
  }, []);

  const closeMic = useCallback(() => {
    cleanup.current();
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const start = useCallback(async () => {
    const mic = await openMic();
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(mic, type ? { mimeType: type, audioBitsPerSecond: 48_000 } : undefined);
    const parts: Blob[] = [];
    const began = performance.now();

    const ctx = new AudioContext();
    const meter = ctx.createAnalyser();
    meter.fftSize = 512;
    ctx.createMediaStreamSource(mic).connect(meter);
    const samples = new Float32Array(meter.fftSize);
    const root = document.documentElement;
    let level = 0;
    let frame = 0;
    const tick = () => {
      meter.getFloatTimeDomainData(samples);
      const loud = Math.min(1, Math.sqrt(samples.reduce((s, v) => s + v * v, 0) / samples.length) * 7);
      level += (loud - level) * (loud > level ? 0.35 : 0.08);
      root.style.setProperty("--level", level.toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    tick();
    const limit = setTimeout(stop, MAX_SECONDS * 1000);

    cleanup.current = () => {
      cancelAnimationFrame(frame);
      clearTimeout(limit);
      root.style.setProperty("--level", "0");
      if (ctx.state !== "closed") void ctx.close();
      cleanup.current = () => {};
    };
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => {
      cleanup.current();
      setRecording(false);
      done.current(new Blob(parts, { type: rec.mimeType || type || "audio/webm" }), (performance.now() - began) / 1000);
    };
    recorder.current = rec;
    rec.start();
    setRecording(true);
  }, [openMic, stop]);

  useEffect(() => closeMic, [closeMic]);
  return { recording, start, stop, openMic, closeMic };
}
