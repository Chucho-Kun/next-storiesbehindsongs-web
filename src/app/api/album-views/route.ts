import { NextRequest, NextResponse } from "next/server";
import { incrementAlbumViews } from "@/db/queries";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid albumId" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid albumId" }, { status: 400 });
  }

  const { albumId } = body as { albumId?: unknown };
  if (typeof albumId !== "number" || !Number.isInteger(albumId) || albumId <= 0) {
    return NextResponse.json({ error: "Invalid albumId" }, { status: 400 });
  }

  try {
    const views = await incrementAlbumViews(albumId);
    if (views === null) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json({ views }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to increment album views", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
