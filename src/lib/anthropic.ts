import Anthropic from "@anthropic-ai/sdk";
import type { GeneratedMom } from "./types";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

const MOM_TOOL = {
  name: "record_meeting_minutes",
  description: "Record structured minutes of meeting extracted from a transcript or chat log.",
  input_schema: {
    type: "object" as const,
    properties: {
      title: {
        type: "string",
        description: "A short, descriptive meeting title.",
      },
      attendees: {
        type: "array",
        items: { type: "string" },
        description: "Names (or identifiers) of people who spoke or participated.",
      },
      summary: {
        type: "string",
        description: "A 2-4 sentence executive summary of the meeting.",
      },
      discussion: {
        type: "array",
        items: {
          type: "object",
          properties: {
            topic: { type: "string" },
            notes: { type: "string" },
          },
          required: ["topic", "notes"],
        },
        description: "Key topics discussed, each with a short set of notes.",
      },
      decisions: {
        type: "array",
        items: { type: "string" },
        description: "Concrete decisions that were made during the meeting.",
      },
      actionItems: {
        type: "array",
        items: {
          type: "object",
          properties: {
            task: { type: "string" },
            owner: {
              type: "string",
              description: "Who owns this action item. Use 'Unassigned' if unclear.",
            },
            dueDate: {
              type: "string",
              description: "Due date if mentioned, otherwise empty string.",
            },
          },
          required: ["task", "owner", "dueDate"],
        },
        description: "Action items / follow-ups with an owner.",
      },
    },
    required: ["title", "attendees", "summary", "discussion", "decisions", "actionItems"],
  },
};

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your environment to generate minutes."
    );
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

export async function generateMinutes(
  rawText: string,
  hint?: { source?: string; titleHint?: string }
): Promise<GeneratedMom> {
  const anthropic = getClient();

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    tools: [MOM_TOOL],
    tool_choice: { type: "tool", name: MOM_TOOL.name },
    messages: [
      {
        role: "user",
        content: [
          "You turn raw meeting transcripts or chat logs into structured Minutes of Meeting.",
          "Extract attendees, a summary, key discussion points, decisions made, and action items with owners.",
          "If information isn't present, leave arrays empty rather than inventing content.",
          hint?.source ? `Source platform: ${hint.source}.` : "",
          hint?.titleHint ? `Suggested title: ${hint.titleHint}.` : "",
          "",
          "Raw transcript / chat log:",
          "---",
          rawText,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("Claude did not return structured minutes.");
  }

  return toolUse.input as GeneratedMom;
}
