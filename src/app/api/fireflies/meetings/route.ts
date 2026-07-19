import { NextResponse } from "next/server";
import { listFirefliesMeetings } from "@/lib/fireflies";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("keyword") || undefined;
  const limit = Number(searchParams.get("limit")) || 25;

  try {
    const meetings = await listFirefliesMeetings({ limit, keyword });
    return NextResponse.json({ meetings });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list Fireflies meetings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
