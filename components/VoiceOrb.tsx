"use client";
import { useEffect, useRef } from "react";
import { voice } from "@/lib/voice";

// A sphere of dots that ripples like a voice, trailing strands of light.
// It swells with your voice while you record, and pulses while a question is read out.
// Drawn on a tall canvas: the orb sits near the top and the strands fall below it.
const DOTS = 2400;
const STRANDS = 58;
const STEPS = 30;

// Ready-made dot colours, by hue (blue to violet) and strength. Building them per dot is slow.
const HUES = 16, FADES = 20;
const palette = Array.from({ length: HUES * FADES }, (_, i) => {
  const hue = 200 + (Math.floor(i / FADES) / (HUES - 1)) * 58;
  const fade = ((i % FADES) + 1) / FADES;
  return `hsla(${hue}, 100%, ${Math.round(62 + fade * 14)}%, ${fade})`;
});

export function VoiceOrb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const golden = Math.PI * (3 - Math.sqrt(5));
    const dots = Array.from({ length: DOTS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / DOTS;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(i * golden) * r, y, Math.sin(i * golden) * r] as const;
    });
    let w = 0, h = 0, frame = 0, visible = true;
    let loud = 0;
    let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;

    const size = () => {
      const ratio = Math.min(devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (ms: number) => {
      const t = ms / 1000;
      const target = voice.speaking ? 0.28 + 0.24 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1)) : voice.level;
      loud += (target - loud) * 0.18;
      const R = w * 0.205 * (1 + loud * 0.09);
      const cx = w / 2;
      const cy = w * 0.31;
      tiltX += (aimX - tiltX) * 0.04;
      tiltY += (aimY - tiltY) * 0.04;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // A soft ring of light behind the rim
      const halo = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.5);
      halo.addColorStop(0, "rgba(30, 80, 255, 0)");
      halo.addColorStop(0.4, `rgba(45, 105, 255, ${0.42 + loud * 0.4})`);
      halo.addColorStop(0.52, "rgba(60, 110, 255, 0.24)");
      halo.addColorStop(1, "rgba(60, 60, 255, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);

      // Strands: each leaves the lower edge of the orb and drifts down like a voice trailing off.
      const fall = h - cy - R * 0.4;
      ctx.lineWidth = 1;
      for (let s = 0; s < STRANDS; s++) {
        const p = s / (STRANDS - 1);
        const a = Math.PI * (0.14 + 0.72 * p);
        const x0 = cx - Math.cos(a) * R * 0.97;
        const y0 = cy + Math.sin(a) * R * 0.97;
        const long = fall * (0.5 + 0.5 * Math.abs(Math.sin(s * 2.4)));
        const light = ctx.createLinearGradient(0, y0, 0, y0 + long);
        const hue = 212 + 46 * Math.abs(Math.sin(s * 1.7));
        light.addColorStop(0, `hsla(${hue}, 100%, 74%, 0.85)`);
        light.addColorStop(0.45, `hsla(${hue + 12}, 95%, 70%, 0.4)`);
        light.addColorStop(1, `hsla(${hue + 24}, 90%, 62%, 0)`);
        ctx.strokeStyle = light;
        ctx.beginPath();
        for (let k = 0; k <= STEPS; k++) {
          const d = k / STEPS;
          const sway = Math.sin(d * 5.2 - t * 0.9 + s * 0.55) * R * (0.2 + loud * 0.2) * d + Math.sin(d * 13 - t * 1.7 + s * 1.9) * R * 0.05 * d;
          const pull = (cx - x0) * 0.55 * d * (1 - d * 0.5);
          const x = x0 + pull + sway - tiltY * R * 0.5 * d;
          const y = y0 + long * d * d * 0.35 + long * d * 0.65;
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }

      // Dots
      const ry = t * 0.16 + tiltY, rx = 0.35 + tiltX;
      const cosY = Math.cos(ry), sinY = Math.sin(ry), cosX = Math.cos(rx), sinX = Math.sin(rx);
      const talk = 0.6 + 0.4 * Math.sin(t * 0.7) * Math.sin(t * 1.9);
      for (const [x, y, z] of dots) {
        const wave = Math.sin(x * 3.1 + t * 1.1) * Math.cos(y * 3.7 - t * 0.8) + 0.5 * Math.sin(z * 6.3 + y * 4 + t * 1.6);
        const m = 1 + wave * (0.085 * talk + loud * 0.15);
        const x1 = x * cosY + z * sinY, z1 = z * cosY - x * sinY;
        const y2 = y * cosX - z1 * sinX, z2 = z1 * cosX + y * sinX;
        const edge = 1 - Math.abs(z2); // brighter at the rim, dark in the middle for the mic
        const glow = Math.min(1, 0.16 + loud * 0.3 + edge * edge * 0.95 + Math.max(0, wave) * 0.4 * edge);
        const dot = 1 + edge * 1.25;
        const hue = Math.max(0, Math.min(HUES - 1, Math.round((0.1 + 0.38 * (y2 + 1) - wave * 0.15) * (HUES - 1))));
        const fade = Math.min(FADES - 1, Math.floor(glow * FADES));
        ctx.fillStyle = palette[hue * FADES + fade];
        ctx.fillRect(cx + x1 * R * m, cy + y2 * R * m, dot, dot);
      }
    };

    const loop = (ms: number) => {
      draw(ms);
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
    const aim = (e: PointerEvent) => {
      aimY = (e.clientX / innerWidth - 0.5) * 0.5;
      aimX = (e.clientY / innerHeight - 0.5) * -0.3;
    };
    const watchSize = new ResizeObserver(() => { size(); wake(); });
    const watchView = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    watchSize.observe(canvas);
    watchView.observe(canvas);
    addEventListener("pointermove", aim, { passive: true });
    still.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      watchSize.disconnect();
      watchView.disconnect();
      removeEventListener("pointermove", aim);
      still.removeEventListener("change", wake);
    };
  }, []);

  return <canvas ref={ref} className="orbCanvas" aria-hidden />;
}
