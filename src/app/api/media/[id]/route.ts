import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { uploads } from "@/db/schema";

export const dynamic = "force-dynamic";

function streamBuffer(buffer: Buffer) {
  let offset = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = Math.min(offset + 1024 * 1024, buffer.length);
      controller.enqueue(new Uint8Array(buffer.subarray(offset, next)));
      offset = next;
      if (offset >= buffer.length) controller.close();
    },
  });
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });

  const [meta] = await db
    .select({ mime: uploads.mime, size: uploads.size })
    .from(uploads)
    .where(eq(uploads.id, id));
  if (!meta) return new Response(null, { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": meta.mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  // Lecture partielle : nécessaire pour les vidéos (notamment sur iPhone).
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : Math.max(0, meta.size - Number(range[2]));
    let end = range[1] && range[2] ? Number(range[2]) : meta.size - 1;
    end = Math.min(end, meta.size - 1);
    start = Math.max(0, start);
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${meta.size}` } });
    }
    const length = end - start + 1;
    const [row] = await db
      .select({ chunk: sql<Buffer>`substring(${uploads.data} from ${start + 1}::int for ${length}::int)` })
      .from(uploads)
      .where(eq(uploads.id, id));
    if (!row) return new Response(null, { status: 404 });
    return new Response(streamBuffer(row.chunk), {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${meta.size}`,
        "Content-Length": String(length),
      },
    });
  }

  const [file] = await db.select({ data: uploads.data }).from(uploads).where(eq(uploads.id, id));
  if (!file) return new Response(null, { status: 404 });
  return new Response(streamBuffer(file.data), {
    headers: { ...headers, "Content-Length": String(meta.size) },
  });
}
