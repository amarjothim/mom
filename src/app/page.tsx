import Link from "next/link";
import { prisma } from "@/lib/db";
import { serializeMom } from "@/lib/mom";
import { SourceBadge } from "@/components/SourceBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const rows = await prisma.meetingMinutes.findMany({
    orderBy: { createdAt: "desc" },
  });
  const moms = rows.map(serializeMom);

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Minutes of Meeting</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {moms.length} saved {moms.length === 1 ? "record" : "records"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/meetings"
            className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            From Fireflies
          </Link>
          <Link
            href="/new"
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            + New MOM
          </Link>
        </div>
      </div>

      {moms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/10 bg-white p-12 text-center dark:border-white/10 dark:bg-neutral-900">
          <p className="text-neutral-500">
            No minutes yet. Paste a transcript or pull a meeting from Fireflies to get started.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-black/5 rounded-xl border border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-900">
          {moms.map((mom) => (
            <li key={mom.id}>
              <Link
                href={`/mom/${mom.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-black/[.02] dark:hover:bg-white/[.03]"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{mom.title}</p>
                  <p className="mt-1 truncate text-sm text-neutral-500">{mom.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <SourceBadge source={mom.source} />
                  <span className="text-xs text-neutral-400">
                    {new Date(mom.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
