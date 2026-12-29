import { fail, isId } from "@/lib/server";
import { store } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isId(id)) return new Response("Not found", { status: 404 });
  try {
    const found = await store.getAudio(id);
    if (!found) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(found.audio), {
      // Not cached, so a deleted recording is really gone.
      headers: { "content-type": found.mime, "cache-control": "no-store", "x-content-type-options": "nosniff" },
    });
  } catch (e) {
    return fail(e);
  }
}
