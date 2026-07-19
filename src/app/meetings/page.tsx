"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { MomEditorValue } from "@/components/MomEditor";
import { MomEditor } from "@/components/MomEditor";

interface FirefliesMeeting {
  id: string;
  title: string;
  date: number | null;
  duration: number | null;
  organizerEmail: string | null;
  participants: string[];
}

export default function MeetingsPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<FirefliesMeeting[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reviewing, setReviewing] = useState<{
    meeting: FirefliesMeeting;
    rawText: string;
    draft: MomEditorValue;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadMeetings(q?: string) {
    try {
      const params = new URLSearchParams();
      if (q) params.set("keyword", q);
      const res = await fetch(`/api/fireflies/meetings?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load meetings");
      setListError(null);
      setMeetings(data.meetings);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  useEffect(() => {
    // Initial data fetch on mount; setState happens after the awaited fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMeetings();
  }, []);

  async function handleGenerate(meeting: FirefliesMeeting) {
    setProcessingId(meeting.id);
    setError(null);
    try {
      const detailRes = await fetch(`/api/fireflies/meetings/${meeting.id}`);
      const detail = await detailRes.json();
      if (!detailRes.ok) throw new Error(detail.error || "Failed to fetch transcript");

      const genRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: detail.rawText,
          source: "fireflies",
          titleHint: detail.title,
        }),
      });
      const gen = await genRes.json();
      if (!genRes.ok) throw new Error(gen.error || "Failed to generate minutes");

      setReviewing({ meeting, rawText: detail.rawText, draft: gen.minutes });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setProcessingId(null);
    }
  }

  async function handleSave() {
    if (!reviewing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/moms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reviewing.draft,
          source: "fireflies",
          meetingDate: reviewing.meeting.date ? new Date(reviewing.meeting.date).toISOString() : null,
          rawTranscript: reviewing.rawText,
          firefliesId: reviewing.meeting.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      router.push(`/mom/${data.mom.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (reviewing) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <h1 className="mb-1 text-2xl font-semibold tracking-tight">Review Minutes</h1>
        <p className="mb-8 text-sm text-neutral-500">
          Generated from Fireflies meeting &ldquo;{reviewing.meeting.title}&rdquo;.
        </p>
        <div className="flex flex-col gap-6 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900">
          <MomEditor
            value={reviewing.draft}
            onChange={(draft) => setReviewing({ ...reviewing, draft })}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => setReviewing(null)}
              className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              Back
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
              {saving ? "Saving..." : "Save Minutes"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Fireflies Meetings</h1>
      <p className="mb-8 text-sm text-neutral-500">
        Pull a meeting Fireflies already recorded from Zoom, Teams, or Google Meet, and turn it
        into structured minutes.
      </p>

      <div className="mb-4 flex gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadMeetings(keyword)}
          placeholder="Search by keyword..."
          className="input"
        />
        <button
          onClick={() => loadMeetings(keyword)}
          className="shrink-0 rounded-md border border-black/10 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
        >
          Search
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {listError && (
        <div className="rounded-xl border border-dashed border-red-300 bg-red-50 p-6 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <p className="font-medium">Couldn&apos;t load Fireflies meetings</p>
          <p className="mt-1">{listError}</p>
          <p className="mt-2 text-neutral-500 dark:text-neutral-400">
            Make sure <code>FIREFLIES_API_KEY</code> is set in your environment.
          </p>
        </div>
      )}

      {!listError && meetings === null && (
        <p className="text-sm text-neutral-500">Loading meetings...</p>
      )}

      {!listError && meetings !== null && meetings.length === 0 && (
        <p className="text-sm text-neutral-500">No meetings found.</p>
      )}

      {!listError && meetings && meetings.length > 0 && (
        <ul className="divide-y divide-black/5 rounded-xl border border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-900">
          {meetings.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{m.title}</p>
                <p className="mt-1 truncate text-sm text-neutral-500">
                  {m.date ? new Date(m.date).toLocaleString() : "Unknown date"}
                  {m.organizerEmail ? ` · ${m.organizerEmail}` : ""}
                </p>
              </div>
              <button
                onClick={() => handleGenerate(m)}
                disabled={processingId === m.id}
                className="shrink-0 rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
              >
                {processingId === m.id ? "Generating..." : "Generate MOM"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
