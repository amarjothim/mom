import { NextResponse } from "next/server";
import { getFirefliesMeeting } from "@/lib/fireflies";

export async function GET(_request: Request, ctx: RouteContext<"/api/fireflies/meetings/[id]">) {
  const { id } = await ctx.params;

  try {
    const meeting = await getFirefliesMeeting(id);
    const rawText = [
      meeting.summaryText ? `Fireflies summary:\n${meeting.summaryText}` : "",
      "Transcript:",
      meeting.transcriptText,
    ]
      .filter(Boolean)
      .join("\n\n");

    return NextResponse.json({
      id: meeting.id,
      title: meeting.title,
      date: meeting.date,
      participants: meeting.participants,
      rawText,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch Fireflies meeting";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
