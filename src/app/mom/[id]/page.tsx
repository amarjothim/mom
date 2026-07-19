"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MomEditor } from "@/components/MomEditor";
import { SourceBadge } from "@/components/SourceBadge";
import { momToMarkdown } from "@/lib/export";
import type { MomRecord } from "@/lib/types";

export default function MomDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [mom, setMom] = useState<MomRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    fetch(`/api/moms/${params.id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Not found");
        setMom(data.mom);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Something went wrong"));
  }, [params.id]);

  async function handleSave() {
    if (!mom) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/moms/${mom.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mom.title,
          attendees: mom.attendees,
          summary: mom.summary,
          discussion: mom.discussion,
          decisions: mom.decisions,
          actionItems: mom.actionItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMom(data.mom);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!mom) return;
    if (!confirm("Delete these minutes? This can't be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/moms/${mom.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setDeleting(false);
    }
  }

  function handleDownload() {
    if (!mom) return;
    const md = momToMarkdown(mom);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mom.title.replace(/[^\w\- ]+/g, "").trim() || "minutes"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (error && !mom) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  if (!mom) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <p className="text-sm text-neutral-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <SourceBadge source={mom.source} />
            <span className="text-xs text-neutral-400">
              Created {new Date(mom.createdAt).toLocaleString()}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{mom.title}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={handleDownload}
            className="rounded-md border border-black/10 px-3 py-1.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            Download .md
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900">
        <MomEditor value={mom} onChange={(v) => setMom({ ...mom, ...v })} />

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="self-start rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {mom.rawTranscript && (
        <div className="mt-6 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900">
          <button
            onClick={() => setShowRaw(!showRaw)}
            className="text-sm font-medium text-neutral-500 hover:text-black dark:hover:text-white"
          >
            {showRaw ? "Hide" : "Show"} original transcript
          </button>
          {showRaw && (
            <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-neutral-50 p-3 text-xs text-neutral-600 dark:bg-neutral-950 dark:text-neutral-400">
              {mom.rawTranscript}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
