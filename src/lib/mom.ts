import type { MeetingMinutes } from "@/generated/prisma/client";
import type { ActionItem, DiscussionItem, MomRecord } from "./types";

function safeParseArray<T>(json: string): T[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function serializeMom(row: MeetingMinutes): MomRecord {
  return {
    id: row.id,
    title: row.title,
    source: row.source,
    meetingDate: row.meetingDate ? row.meetingDate.toISOString() : null,
    attendees: safeParseArray<string>(row.attendees),
    summary: row.summary,
    discussion: safeParseArray<DiscussionItem>(row.discussion),
    decisions: safeParseArray<string>(row.decisions),
    actionItems: safeParseArray<ActionItem>(row.actionItems),
    rawTranscript: row.rawTranscript,
    firefliesId: row.firefliesId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
