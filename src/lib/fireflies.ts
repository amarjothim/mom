const FIREFLIES_API_URL = "https://api.fireflies.ai/graphql";

function getApiKey(): string {
  const key = process.env.FIREFLIES_API_KEY;
  if (!key) {
    throw new Error(
      "FIREFLIES_API_KEY is not set. Add it to your environment to list Fireflies meetings."
    );
  }
  return key;
}

async function firefliesQuery<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(FIREFLIES_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const json = await res.json();
  if (!res.ok || json.errors) {
    const message = json.errors?.[0]?.message || `Fireflies API error (${res.status})`;
    throw new Error(message);
  }
  return json.data as T;
}

export interface FirefliesMeetingSummary {
  id: string;
  title: string;
  date: number | null;
  duration: number | null;
  organizerEmail: string | null;
  participants: string[];
}

export async function listFirefliesMeetings(opts: {
  limit?: number;
  keyword?: string;
}): Promise<FirefliesMeetingSummary[]> {
  const query = `
    query Transcripts($limit: Int, $keyword: String) {
      transcripts(limit: $limit, keyword: $keyword) {
        id
        title
        date
        duration
        organizer_email
        participants
      }
    }
  `;

  const data = await firefliesQuery<{
    transcripts: Array<{
      id: string;
      title: string | null;
      date: number | null;
      duration: number | null;
      organizer_email: string | null;
      participants: string[] | null;
    }>;
  }>(query, { limit: opts.limit ?? 25, keyword: opts.keyword });

  return data.transcripts.map((t) => ({
    id: t.id,
    title: t.title || "Untitled meeting",
    date: t.date ?? null,
    duration: t.duration ?? null,
    organizerEmail: t.organizer_email ?? null,
    participants: t.participants ?? [],
  }));
}

export interface FirefliesMeetingDetail {
  id: string;
  title: string;
  date: number | null;
  participants: string[];
  transcriptText: string;
  summaryText: string;
}

export async function getFirefliesMeeting(id: string): Promise<FirefliesMeetingDetail> {
  const query = `
    query Transcript($id: String!) {
      transcript(id: $id) {
        id
        title
        date
        participants
        sentences {
          speaker_name
          text
        }
        summary {
          overview
          gist
          short_summary
          bullet_gist
          shorthand_bullet
          action_items
          keywords
        }
      }
    }
  `;

  const data = await firefliesQuery<{
    transcript: {
      id: string;
      title: string | null;
      date: number | null;
      participants: string[] | null;
      sentences: Array<{ speaker_name: string | null; text: string | null }> | null;
      summary: {
        overview: string | null;
        gist: string | null;
        short_summary: string | null;
        bullet_gist: string | null;
        shorthand_bullet: string | null;
        action_items: string | null;
        keywords: string[] | null;
      } | null;
    } | null;
  }>(query, { id });

  const t = data.transcript;
  if (!t) {
    throw new Error("Meeting not found in Fireflies");
  }

  const transcriptText = (t.sentences ?? [])
    .map((s) => `${s.speaker_name || "Unknown"}: ${s.text || ""}`)
    .join("\n");

  const summaryParts = [
    t.summary?.overview,
    t.summary?.gist,
    t.summary?.short_summary,
    t.summary?.bullet_gist,
    t.summary?.shorthand_bullet,
    t.summary?.action_items ? `Action items (from Fireflies):\n${t.summary.action_items}` : null,
  ].filter(Boolean);

  return {
    id: t.id,
    title: t.title || "Untitled meeting",
    date: t.date ?? null,
    participants: t.participants ?? [],
    transcriptText,
    summaryText: summaryParts.join("\n\n"),
  };
}
