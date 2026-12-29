// Checks every route against a running app that uses the mock: node scripts/check.mjs http://localhost:3026
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.argv[2] ?? "http://localhost:3026";
const get = async (p) => { const r = await fetch(base + p); return [r.status, await r.json().catch(() => null)]; };
const clip = new Blob([Buffer.alloc(400, 7)], { type: "audio/webm;codecs=opus" });
async function answer(over = {}) {
  const f = new FormData();
  const v = { audio: clip, lang: "hi-IN", questionId: "q1", responseId: randomUUID(), kind: "main", ...over };
  for (const [k, x] of Object.entries(v)) f.append(k, x);
  const r = await fetch(base + "/api/answer", { method: "POST", body: f });
  return [r.status, await r.json(), v.responseId];
}
const page = async () => (await fetch(base + "/results")).text();

for (const lang of ["hi-IN", "bn-IN", "ta-IN", "te-IN", "mr-IN", "gu-IN", "kn-IN", "ml-IN", "pa-IN", "od-IN", "en-IN"]) {
  const [s, b] = await get(`/api/speak?q=q1&lang=${lang}`);
  assert.equal(s, 200); assert.ok(b.text && b.audio);
}
assert.equal((await get("/api/speak?q=anything&lang=hi-IN"))[0], 400);
assert.equal((await get("/api/speak?q=q1&lang=xx"))[0], 400);
assert.equal((await answer({ responseId: "../../etc" }))[0], 400);
assert.equal((await answer({ audio: new Blob(["<script>"], { type: "text/html" }) }))[0], 400);
assert.equal((await answer({ audio: new Blob([Buffer.alloc(1_600_000)], { type: "audio/webm" }) }))[0], 413);
assert.equal((await answer({ kind: "followup" }))[0], 400, "a follow-up needs a main answer first");

const ids = [];
let followed = 0;
for (let i = 0; i < 4; i++) {
  const [s, b, id] = await answer();
  assert.equal(s, 200); ids.push(id);
  if (b.followup) { followed++; assert.equal((await answer({ responseId: id, kind: "followup" }))[0], 200); }
}
assert.ok(followed > 0, "at least one vague answer gets a follow-up");

const html = await page();
for (const id of ids) assert.ok(!html.includes(id), "private ids must not reach the results page");
const audio = [...new Set(html.match(/\/api\/audio\/[0-9a-f-]{36}/g) ?? [])];
const [s, r] = await get("/api/results?q=q1");
assert.equal(s, 200);
const grouped = r.summary.themes.flatMap((t) => t.answerIds);
assert.equal(new Set(grouped).size, grouped.length, "each answer is counted once");
assert.ok(grouped.length >= 4);
const heard = await fetch(`${base}/api/audio/${grouped[0]}`);
assert.equal(heard.status, 200); assert.ok((await heard.arrayBuffer()).byteLength > 0);

const before = grouped.length;
for (const id of ids) {
  const d = await fetch(base + "/api/response", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ responseId: id }) });
  assert.equal(d.status, 200);
}
const gone = await Promise.all(grouped.map(async (id) => (await fetch(`${base}/api/audio/${id}`)).status));
assert.equal(gone.filter((x) => x === 404).length, 4, "deleted recordings are gone");
console.log(`All checks passed on ${base} (${before} grouped, ${followed} follow-ups, ${audio.length} players)`);
