import { fail, isId } from "@/lib/server";
import { store } from "@/lib/store";

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  if (!isId(body?.responseId)) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    await store.deleteResponse(body.responseId);
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
