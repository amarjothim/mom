"use client";

import type { ActionItem, DiscussionItem } from "@/lib/types";

export interface MomEditorValue {
  title: string;
  attendees: string[];
  summary: string;
  discussion: DiscussionItem[];
  decisions: string[];
  actionItems: ActionItem[];
}

export function MomEditor({
  value,
  onChange,
}: {
  value: MomEditorValue;
  onChange: (value: MomEditorValue) => void;
}) {
  function set<K extends keyof MomEditorValue>(key: K, v: MomEditorValue[K]) {
    onChange({ ...value, [key]: v });
  }

  return (
    <div className="flex flex-col gap-6">
      <Field label="Title">
        <input
          value={value.title}
          onChange={(e) => set("title", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Attendees" hint="Comma-separated">
        <input
          value={value.attendees.join(", ")}
          onChange={(e) =>
            set(
              "attendees",
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
          className="input"
        />
      </Field>

      <Field label="Summary">
        <textarea
          value={value.summary}
          onChange={(e) => set("summary", e.target.value)}
          rows={3}
          className="input resize-y"
        />
      </Field>

      <Field label="Discussion points">
        <ListEditor
          items={value.discussion}
          onChange={(items) => set("discussion", items)}
          empty={{ topic: "", notes: "" }}
          renderRow={(item, update) => (
            <div className="grid grid-cols-[1fr_2fr] gap-2">
              <input
                value={item.topic}
                onChange={(e) => update({ ...item, topic: e.target.value })}
                placeholder="Topic"
                className="input"
              />
              <input
                value={item.notes}
                onChange={(e) => update({ ...item, notes: e.target.value })}
                placeholder="Notes"
                className="input"
              />
            </div>
          )}
        />
      </Field>

      <Field label="Decisions">
        <ListEditor
          items={value.decisions}
          onChange={(items) => set("decisions", items)}
          empty=""
          renderRow={(item, update) => (
            <input
              value={item}
              onChange={(e) => update(e.target.value)}
              placeholder="Decision"
              className="input"
            />
          )}
        />
      </Field>

      <Field label="Action items">
        <ListEditor
          items={value.actionItems}
          onChange={(items) => set("actionItems", items)}
          empty={{ task: "", owner: "", dueDate: "" }}
          renderRow={(item, update) => (
            <div className="grid grid-cols-[2fr_1fr_1fr] gap-2">
              <input
                value={item.task}
                onChange={(e) => update({ ...item, task: e.target.value })}
                placeholder="Task"
                className="input"
              />
              <input
                value={item.owner}
                onChange={(e) => update({ ...item, owner: e.target.value })}
                placeholder="Owner"
                className="input"
              />
              <input
                value={item.dueDate}
                onChange={(e) => update({ ...item, dueDate: e.target.value })}
                placeholder="Due date"
                className="input"
              />
            </div>
          )}
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-baseline gap-2">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-neutral-400">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function ListEditor<T>({
  items,
  onChange,
  empty,
  renderRow,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  empty: T;
  renderRow: (item: T, update: (next: T) => void) => React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="flex-1">
            {renderRow(item, (next) => {
              const copy = [...items];
              copy[i] = next;
              onChange(copy);
            })}
          </div>
          <button
            type="button"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="shrink-0 text-neutral-400 hover:text-red-500"
            aria-label="Remove"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, empty])}
        className="self-start text-sm text-neutral-500 hover:text-black dark:hover:text-white"
      >
        + Add
      </button>
    </div>
  );
}
