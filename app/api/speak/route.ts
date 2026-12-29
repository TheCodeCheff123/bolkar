import { findLanguage } from "@/lib/languages";
import { fail, tooMany } from "@/lib/server";
import { speak, translate } from "@/lib/sarvam";
import { store } from "@/lib/store";
import { strings } from "@/lib/strings";
import { findQuestion } from "@/lib/survey";

type Spoken = { text: string; audio: string };

// Only reads out the survey's own text, so nobody can spend credits on other text.
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const lang = findLanguage(params.get("lang"));
  const q = params.get("q");
  // The consent note is read aloud too, for people who do not read.
  const question = q === "consent" ? { text: strings.consent } : findQuestion(q);
  if (!lang || !question) return Response.json({ error: "bad_request" }, { status: 400 });
  if (tooMany(req, "speak", 90)) return Response.json({ error: "slow_down" }, { status: 429 });
  try {
    const key = `speak2:${lang.code}:${lang.voice}:${question.text}`;
    const saved = await store.getCache<Spoken>(key);
    if (saved) return Response.json(saved);
    const text = await translate(question.text, lang.code);
    const out: Spoken = { text, audio: await speak(text, lang) };
    await store.setCache(key, out);
    return Response.json(out);
  } catch (e) {
    return fail(e);
  }
}
