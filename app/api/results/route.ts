import { summarise } from "@/lib/results";
import { fail, tooMany } from "@/lib/server";
import { findQuestion } from "@/lib/survey";

export const maxDuration = 60;

export async function GET(req: Request) {
  const question = findQuestion(new URL(req.url).searchParams.get("q"));
  if (!question) return Response.json({ error: "bad_request" }, { status: 400 });
  if (tooMany(req, "results", 60)) return Response.json({ error: "slow_down" }, { status: 429 });
  try {
    return Response.json({ summary: await summarise(question.id) });
  } catch (e) {
    return fail(e);
  }
}
