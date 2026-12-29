import { findLanguage } from "@/lib/languages";
import { fail, tooMany } from "@/lib/server";
import { translate } from "@/lib/sarvam";
import { store } from "@/lib/store";
import { strings, type Strings } from "@/lib/strings";

export async function GET(req: Request) {
  const lang = findLanguage(new URL(req.url).searchParams.get("lang"));
  if (!lang) return Response.json({ error: "bad_request" }, { status: 400 });
  if (lang.code === "en-IN") return Response.json(strings);
  if (tooMany(req, "strings", 60)) return Response.json({ error: "slow_down" }, { status: 429 });
  try {
    const key = `strings2:${lang.code}:${JSON.stringify(strings)}`;
    const saved = await store.getCache<Strings>(key);
    if (saved) return Response.json(saved);
    const entries = await Promise.all(
      Object.entries(strings).map(async ([k, v]) => [k, await translate(v, lang.code)] as const),
    );
    const out = Object.fromEntries(entries);
    await store.setCache(key, out);
    return Response.json(out);
  } catch (e) {
    return fail(e);
  }
}
