import type { MomRecord } from "./types";

export function momToMarkdown(mom: MomRecord): string {
  const lines: string[] = [];
  lines.push(`# ${mom.title}`);
  lines.push("");
  if (mom.meetingDate) {
    lines.push(`**Date:** ${new Date(mom.meetingDate).toLocaleDateString()}`);
  }
  lines.push(`**Source:** ${mom.source}`);
  if (mom.attendees.length) {
    lines.push(`**Attendees:** ${mom.attendees.join(", ")}`);
  }
  lines.push("");

  if (mom.summary) {
    lines.push("## Summary", "", mom.summary, "");
  }

  if (mom.discussion.length) {
    lines.push("## Discussion", "");
    for (const d of mom.discussion) {
      lines.push(`- **${d.topic}**: ${d.notes}`);
    }
    lines.push("");
  }

  if (mom.decisions.length) {
    lines.push("## Decisions", "");
    for (const d of mom.decisions) {
      lines.push(`- ${d}`);
    }
    lines.push("");
  }

  if (mom.actionItems.length) {
    lines.push("## Action Items", "");
    for (const a of mom.actionItems) {
      const parts = [a.task];
      const meta = [a.owner && `Owner: ${a.owner}`, a.dueDate && `Due: ${a.dueDate}`]
        .filter(Boolean)
        .join(", ");
      if (meta) parts.push(`(${meta})`);
      lines.push(`- [ ] ${parts.join(" ")}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
