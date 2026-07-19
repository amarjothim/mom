import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeMom } from "@/lib/mom";
import type { ActionItem, DiscussionItem } from "@/lib/types";

export async function GET() {
  const rows = await prisma.meetingMinutes.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ moms: rows.map(serializeMom) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const attendees: string[] = Array.isArray(body.attendees) ? body.attendees : [];
  const discussion: DiscussionItem[] = Array.isArray(body.discussion) ? body.discussion : [];
  const decisions: string[] = Array.isArray(body.decisions) ? body.decisions : [];
  const actionItems: ActionItem[] = Array.isArray(body.actionItems) ? body.actionItems : [];

  const row = await prisma.meetingMinutes.create({
    data: {
      title: body.title.trim(),
      source: typeof body.source === "string" ? body.source : "other",
      meetingDate: body.meetingDate ? new Date(body.meetingDate) : null,
      attendees: JSON.stringify(attendees),
      summary: typeof body.summary === "string" ? body.summary : "",
      discussion: JSON.stringify(discussion),
      decisions: JSON.stringify(decisions),
      actionItems: JSON.stringify(actionItems),
      rawTranscript: typeof body.rawTranscript === "string" ? body.rawTranscript : null,
      firefliesId: typeof body.firefliesId === "string" ? body.firefliesId : null,
    },
  });

  return NextResponse.json({ mom: serializeMom(row) }, { status: 201 });
}
