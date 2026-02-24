"use client";

import { useEffect, useState } from "react";

type Note = {
  id: number;
  title: string;
  body: string;
  isDone: boolean;
  createdAt: string;
};

export function NotesPanel() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    const res = await fetch("/api/notes", { cache: "no-store" });
    if (!res.ok) {
      setError(`Load failed (${res.status})`);
      return;
    }
    setNotes((await res.json()) as Note[]);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    const t = title.trim();
    if (!t || busy) return;

    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: t, body: body.trim() }),
      });

      if (!res.ok) {
        const msg =
          (await res.json().catch(() => null))?.error ??
          `Create failed (${res.status})`;
        setError(msg);
        return;
      }

      setTitle("");
      setBody("");
      await load();
    } finally {
      setBusy(false);
    }
  };

  const toggleDone = async (id: number, isDone: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, isDone: !isDone }),
      });
      if (!res.ok) {
        setError(`Update failed (${res.status})`);
        return;
      }
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-white/10 bg-white/5 p-4">
      <h2 className="mb-3 text-lg font-semibold">Notes (Neon)</h2>

      <div className="flex flex-col gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title…"
          className="w-full rounded-md border border-white/10 bg-transparent px-3 py-2 text-sm outline-none"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Body (optional)…"
          className="min-h-[90px] w-full rounded-md border border-white/10 bg-transparent px-3 py-2 text-sm outline-none"
        />
        <div className="flex justify-end">
          <button
            onClick={add}
            disabled={busy || title.trim().length === 0}
            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-black disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}

      <ul className="mt-4 space-y-2">
        {notes.map((n) => (
          <li
            key={n.id}
            className="flex items-center justify-between gap-3 rounded-md border border-white/10 px-3 py-2 text-sm"
          >
            <div className="min-w-0">
              <p className={n.isDone ? "line-through opacity-70" : ""}>
                {n.title}
              </p>
              {n.body ? (
                <p className="mt-1 text-xs opacity-70">{n.body}</p>
              ) : null}
            </div>
            <button
              onClick={() => toggleDone(n.id, n.isDone)}
              className="shrink-0 rounded-md border border-white/10 px-2 py-1 text-xs"
            >
              {n.isDone ? "Undo" : "Done"}
            </button>
          </li>
        ))}
        {!notes.length ? (
          <li className="text-sm opacity-70">No notes yet.</li>
        ) : null}
      </ul>
    </section>
  );
}