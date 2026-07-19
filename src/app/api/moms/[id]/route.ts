import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeMom } from "@/lib/mom";
import type { ActionItem, DiscussionItem } from "@/lib/types";

export async function GET(_request: Request, ctx: RouteContext<"/api/moms/[id]">) {
  const { id } = await ctx.params;
  const row = await prisma.meetingMinutes.findUnique({ where: { id } });
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ mom: serializeMom(row) });
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/moms/[id]">) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string") data.title = body.title;
  if (typeof body.source === "string") data.source = body.source;
  if (body.meetingDate !== undefined) {
    data.meetingDate = body.meetingDate ? new Date(body.meetingDate) : null;
  }
  if (Array.isArray(body.attendees)) data.attendees = JSON.stringify(body.attendees as string[]);
  if (typeof body.summary === "string") data.summary = body.summary;
  if (Array.isArray(body.discussion)) data.discussion = JSON.stringify(body.discussion as DiscussionItem[]);
  if (Array.isArray(body.decisions)) data.decisions = JSON.stringify(body.decisions as string[]);
  if (Array.isArray(body.actionItems)) data.actionItems = JSON.stringify(body.actionItems as ActionItem[]);

  try {
    const row = await prisma.meetingMinutes.update({ where: { id }, data });
    return NextResponse.json({ mom: serializeMom(row) });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/moms/[id]">) {
  const { id } = await ctx.params;
  try {
    await prisma.meetingMinutes.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
