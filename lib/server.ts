import "server-only";
import { SarvamError } from "./sarvam";

const hits = new Map<string, number[]>();

/** A light brake on abuse. It counts per server, so it is not a hard limit. */
export function tooMany(req: Request, bucket: string, max: number, windowMs = 10 * 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return recent.length >= max;
}

export function fail(e: unknown) {
  console.error(e);
  const noKey = e instanceof SarvamError && e.status === 503 && e.message.includes("SARVAM_API_KEY");
  return Response.json({ error: noKey ? "no_key" : "failed" }, { status: noKey ? 503 : 502 });
}

export const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);
