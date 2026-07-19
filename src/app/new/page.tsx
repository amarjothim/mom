"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MOM_SOURCES } from "@/lib/types";
import type { MomEditorValue } from "@/components/MomEditor";
import { MomEditor } from "@/components/MomEditor";

export default function NewMomPage() {
  const router = useRouter();
  const [step, setStep] = useState<"paste" | "review">("paste");
  const [source, setSource] = useState("zoom");
  const [meetingDate, setMeetingDate] = useState("");
  const [rawText, setRawText] = useState("");
  const [draft, setDraft] = useState<MomEditorValue | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!rawText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, source }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate minutes");
      setDraft(data.minutes);
      setStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!draft) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/moms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          source,
          meetingDate: meetingDate || null,
          rawTranscript: rawText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      router.push(`/mom/${data.mom.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">New Minutes of Meeting</h1>
      <p className="mb-8 text-sm text-neutral-500">
        Paste a transcript or chat log (Zoom, Teams, Google Meet, Google Chat) and let Claude
        structure it into minutes.
      </p>

      {step === "paste" && (
        <div className="flex flex-col gap-5 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="input"
              >
                {MOM_SOURCES.filter((s) => s.value !== "fireflies").map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Meeting date</label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Transcript / chat log</label>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={14}
              placeholder="Paste the raw transcript or chat export here..."
              className="input resize-y font-mono text-xs"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={loading || !rawText.trim()}
            className="self-start rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {loading ? "Generating..." : "Generate Minutes"}
          </button>
        </div>
      )}

      {step === "review" && draft && (
        <div className="flex flex-col gap-6 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900">
          <MomEditor value={draft} onChange={setDraft} />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-2">
            <button
              onClick={() => setStep("paste")}
              className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              Back
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
              {loading ? "Saving..." : "Save Minutes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
