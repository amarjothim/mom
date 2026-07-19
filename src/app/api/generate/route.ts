import { NextResponse } from "next/server";
import { generateMinutes } from "@/lib/anthropic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const rawText = typeof body?.rawText === "string" ? body.rawText.trim() : "";
  const source = typeof body?.source === "string" ? body.source : undefined;
  const titleHint = typeof body?.titleHint === "string" ? body.titleHint : undefined;

  if (!rawText) {
    return NextResponse.json({ error: "rawText is required" }, { status: 400 });
  }

  try {
    const minutes = await generateMinutes(rawText, { source, titleHint });
    return NextResponse.json({ minutes });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate minutes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
