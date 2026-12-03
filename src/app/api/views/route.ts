import { NextRequest, NextResponse } from "next/server";
import { incrementStoryViews } from "@/db/queries";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid storyId" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid storyId" }, { status: 400 });
  }

  const { storyId } = body as { storyId?: unknown };
  if (typeof storyId !== "number" || !Number.isInteger(storyId) || storyId <= 0) {
    return NextResponse.json({ error: "Invalid storyId" }, { status: 400 });
  }

  try {
    const views = await incrementStoryViews(storyId);
    if (views === null) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    return NextResponse.json({ views }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to increment story views", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
