import { SITE_URL } from "@/lib/analytics";
import { buildLlmsTxt } from "@/lib/llms";
import {
  getAlbumsForLlms,
  getBandsIndex,
  getLlmsLastUpdated,
  getStoriesForLlms,
} from "@/db/queries";

export const revalidate = 3600;

export async function GET() {
  const [bands, albums, stories, lastUpdated] = await Promise.all([
    getBandsIndex(),
    getAlbumsForLlms(),
    getStoriesForLlms(),
    getLlmsLastUpdated(),
  ]);

  const body = buildLlmsTxt({
    base: SITE_URL,
    lastUpdated,
    bands,
    albums,
    stories,
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
