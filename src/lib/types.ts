export type MomSource =
  | "zoom"
  | "teams"
  | "google_meet"
  | "google_chat"
  | "fireflies"
  | "other";

export const MOM_SOURCES: { value: MomSource; label: string }[] = [
  { value: "zoom", label: "Zoom" },
  { value: "teams", label: "Microsoft Teams" },
  { value: "google_meet", label: "Google Meet" },
  { value: "google_chat", label: "Google Chat" },
  { value: "fireflies", label: "Fireflies" },
  { value: "other", label: "Other" },
];

export interface DiscussionItem {
  topic: string;
  notes: string;
}

export interface ActionItem {
  task: string;
  owner: string;
  dueDate: string;
}

export interface GeneratedMom {
  title: string;
  attendees: string[];
  summary: string;
  discussion: DiscussionItem[];
  decisions: string[];
  actionItems: ActionItem[];
}

export interface MomRecord {
  id: string;
  title: string;
  source: string;
  meetingDate: string | null;
  attendees: string[];
  summary: string;
  discussion: DiscussionItem[];
  decisions: string[];
  actionItems: ActionItem[];
  rawTranscript: string | null;
  firefliesId: string | null;
  createdAt: string;
  updatedAt: string;
}
