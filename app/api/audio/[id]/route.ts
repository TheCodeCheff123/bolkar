import { fail, isId } from "@/lib/server";
import { store } from "@/lib/store";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isId(id)) return new Response("Not found", { status: 404 });
  try {
    const found = await store.getAudio(id);
    if (!found) return new Response("Not found", { status: 404 });
    const size = found.audio.byteLength;
    const headers: Record<string, string> = {
      // Not cached, so a deleted recording is really gone.
      "content-type": found.mime, "cache-control": "no-store", "x-content-type-options": "nosniff",
      "accept-ranges": "bytes",
    };

    // Safari and iPhones ask for audio in pieces, and won't play it if they get the whole file back.
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range")?.trim() ?? "");
    if (!range || (!range[1] && !range[2])) {
      return new Response(found.audio, { headers: { ...headers, "content-length": String(size) } });
    }
    const [, from, to] = range;
    const start = from ? Number(from) : Math.max(0, size - Number(to)); // "-500" means the last 500 bytes
    const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${size}` } });
    return new Response(found.audio.slice(start, end + 1), {
      status: 206,
      headers: { ...headers, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) },
    });
  } catch (e) {
    return fail(e);
  }
}
