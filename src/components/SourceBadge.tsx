import { MOM_SOURCES } from "@/lib/types";

const COLORS: Record<string, string> = {
  zoom: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  teams: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  google_meet: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  google_chat: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  fireflies: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  other: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
};

export function SourceBadge({ source }: { source: string }) {
  const label = MOM_SOURCES.find((s) => s.value === source)?.label ?? source;
  const color = COLORS[source] ?? COLORS.other;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
