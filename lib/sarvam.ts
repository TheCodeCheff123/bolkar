import "server-only";
import type { Language } from "./languages";

export class SarvamError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(path: string, body: FormData | object, timeout = 30_000): Promise<T> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new SarvamError(503, "SARVAM_API_KEY is not set");
  const base = process.env.SARVAM_BASE_URL || "https://api.sarvam.ai"; // only changed for tests
  const isForm = body instanceof FormData;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(base + path, {
      method: "POST",
      headers: { "api-subscription-key": key, ...(isForm ? {} : { "content-type": "application/json" }) },
      body: isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
      cache: "no-store",
    });
    if (res.ok) return (await res.json()) as T;
    const detail = (await res.text()).slice(0, 300);
    // Busy or briefly down: wait a moment and try once more.
    if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 900));
      continue;
    }
    throw new SarvamError(res.status, `Sarvam ${path} returned ${res.status}: ${detail}`);
  }
}

/** Saaras: speech to text, either as spoken or straight into English. */
export async function listen(audio: Blob, lang: string, mode: "transcribe" | "translate") {
  const form = new FormData();
  const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : audio.type.includes("wav") ? "wav" : "webm";
  form.append("file", audio, `answer.${ext}`);
  form.append("model", "saaras:v4");
  form.append("mode", mode);
  form.append("language_code", lang);
  const out = await call<{ transcript: string }>("/speech-to-text", form);
  return out.transcript.trim();
}

// English words left inside a translation. The name "Sarvam AI" is allowed to stay.
export const hasEnglish = (text: string) => /[A-Za-z]{2,}/.test(text.replace(/Sarvam( AI)?/g, ""));

/** Mayura: English into the parent's language, in everyday words, without leaving English words in. */
export async function translate(text: string, lang: string) {
  if (lang === "en-IN") return text;
  let best = "";
  for (const mode of ["classic-colloquial", "formal"]) {
    const out = await call<{ translated_text: string }>("/translate", {
      input: text,
      source_language_code: "en-IN",
      target_language_code: lang,
      model: "mayura:v1",
      mode,
    });
    best = out.translated_text.trim();
    if (!hasEnglish(best)) break; // formal is the fallback: stiffer, but with no English
  }
  return best;
}

/** Mayura, the other way: the person's language into English. */
export async function toEnglish(text: string, lang: string) {
  if (lang === "en-IN") return text;
  const out = await call<{ translated_text: string }>("/translate", {
    input: text,
    source_language_code: lang,
    target_language_code: "en-IN",
    model: "mayura:v1",
    mode: "formal",
  });
  return out.translated_text.trim();
}

/** Bulbul: read text aloud. Returns base64 MP3. */
export async function speak(text: string, lang: Language) {
  const out = await call<{ audios: string[] }>("/text-to-speech", {
    text,
    language_code: lang.code,
    model: "bulbul:v4-flash",
    speaker: lang.voice,
    pace: 0.95,
    output_audio_codec: "mp3",
  });
  return out.audios[0];
}

/** Prism: how likely is it that this answer needs a follow-up question? 0 to 1. */
export async function needsFollowup(question: string, answer: string) {
  const out = await call<{ answers: { vague: { noul: number } } }>(
    "/v2/systemone",
    {
      model: "sarvam-prism",
      state: { question, answer },
      questions: {
        vague: {
          type: "noul",
          instructions: "Is this spoken survey answer too vague to act on, so that one follow-up question is needed?",
          criteria: {
            true: "The answer only names a topic, such as 'a problem with the bus', 'money' or 'she is often sick', without saying what happens or why",
            false: "The answer explains what happens or why, or asks for one specific change",
          },
        },
      },
    },
    10_000,
  );
  return out.answers.vague.noul;
}

// The conversations version of Sarvam 105B answers straight away. The standard one can spend
// its whole reply thinking, even with reasoning off, and then send back nothing.
async function chat(system: string, user: string, maxTokens: number, extra: object = {}) {
  const out = await call<{ choices: { message: { content: string | null } }[] }>(
    "/v2/chat/completions",
    {
      model: "sarvam-105b-conversations",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
      max_tokens: maxTokens,
      ...extra,
    },
    45_000,
  );
  const content = out.choices[0]?.message.content;
  if (!content) throw new SarvamError(502, "Sarvam 105B sent an empty reply");
  return content;
}

/** Sarvam 105B: one short line of text. */
export const write = (system: string, user: string) => chat(system, user, 60);

/** Sarvam 105B: a reply that must match a JSON schema. */
export async function think<T>(name: string, system: string, user: string, schema: object, maxTokens: number) {
  const response_format = { type: "json_schema", json_schema: { name, strict: true, schema } };
  return JSON.parse(await chat(system, user, maxTokens, { response_format })) as T;
}
