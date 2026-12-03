import { eq } from "drizzle-orm";
import { db } from "@/db";
import { albums } from "@/db/schema";

type Params = { params: Promise<{ id: string }> };

/** Sirve la portada desde Postgres. La URL lleva `?v={updatedAt}`, por eso la
 * respuesta es inmutable. Es pública: no pasa por Basic Auth. */
export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return new Response(null, { status: 404 });
  }

  const [row] = await db
    .select({ coverData: albums.coverData, coverMime: albums.coverMime })
    .from(albums)
    .where(eq(albums.id, Number(id)))
    .limit(1);

  if (!row?.coverData || !row.coverMime) {
    return new Response(null, { status: 404 });
  }

  return new Response(new Uint8Array(row.coverData), {
    headers: {
      "Content-Type": row.coverMime,
      "Content-Length": String(row.coverData.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
