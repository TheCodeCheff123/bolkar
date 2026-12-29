"use client";
import { useEffect } from "react";
import { animate, inView, motionValue, scroll, springValue, stagger } from "motion";

const spring = { type: "spring", stiffness: 110, damping: 19 } as const;
type Offset = NonNullable<NonNullable<Parameters<typeof scroll>[1]>["offset"]>;

/**
 * Scroll motion for the landing page. The page is written complete on the server; this only adds movement,
 * and only hides something when it is still below the screen. Nothing runs if less motion is asked for.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = document.querySelector<HTMLElement>(".lp")!;
    const all = (what: string) => [...page.querySelectorAll<HTMLElement>(what)];
    const stops: (() => void)[] = [];

    // Follow the scroll with a soft spring, as a number from 0 to 1.
    const follow = (target: Element, offset: string[], then: (p: number) => void, soft = true) => {
      const raw = motionValue(0);
      const smooth = soft ? springValue(raw, { stiffness: 140, damping: 28, restDelta: 0.0005 }) : raw;
      stops.push(smooth.on("change", then), scroll((p: number) => raw.set(p), { target, offset: offset as Offset }), () => smooth.destroy());
    };

    for (const el of all("[data-progress]")) {
      follow(el, el.dataset.progress!.split(", "), (p) => el.style.setProperty("--p", p.toFixed(4)));
    }
    for (const el of all("[data-steps]")) {
      const n = Number(el.dataset.steps);
      follow(el, ["start start", "end end"], (p) => { el.dataset.step = String(Math.min(n - 1, Math.floor(p * n))); }, false);
    }
    // Each card in the deck sinks back as the next one slides over it.
    const cards = all(".deck > li");
    cards.slice(1).forEach((next, i) => follow(next, ["start 0.6", "start 0.1"], (p) => cards[i].style.setProperty("--q", p.toFixed(4))));

    const arrive = (trigger: Element, parts: HTMLElement[], gap: number, far = 44) => {
      if (trigger.getBoundingClientRect().top < innerHeight) return;
      for (const p of parts) { p.style.opacity = "0"; p.style.transform = `translateY(${far}px)`; }
      stops.push(inView(trigger, () => { animate(parts, { opacity: 1, y: [far, 0] }, { ...spring, delay: stagger(gap) }); }, { margin: "0px 0px -12% 0px" }));
    };
    for (const el of all("[data-rise]")) arrive(el, el.dataset.rise === "each" ? [...el.children] as HTMLElement[] : [el], 0.22);
    for (const h of all("h2:has(> .w)")) arrive(h, [...h.children] as HTMLElement[], 0.06, 34);
    for (const list of all("[data-grow]")) {
      const bars = [...list.querySelectorAll<HTMLElement>("i")];
      if (list.getBoundingClientRect().top < innerHeight) continue;
      for (const b of bars) { b.style.transformOrigin = "0 50%"; b.style.transform = "scaleX(0)"; }
      stops.push(inView(list, () => { animate(bars, { scaleX: [0, 1] }, { ...spring, damping: 22, delay: stagger(0.15) }); }, { amount: 0.4 }));
    }

    return () => {
      stops.forEach((stop) => stop());
      for (const el of all("[style]")) for (const k of ["--p", "--q", "opacity", "transform"]) el.style.removeProperty(k);
    };
  }, []);
  return null;
}
