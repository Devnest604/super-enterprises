"use client";

import { BellRing, Pencil, Pin, PinOff, Plus, Search, Share2, Trash2, Users } from "lucide-react";
import { useState } from "react";

import { ListState, useAdminData } from "@/components/admin/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { api } from "@/lib/api";
import { istDate } from "@/lib/trip";

const COLORS = {
  white: "bg-white border-slate-200",
  blue: "bg-blue-50 border-blue-200",
  green: "bg-green-50 border-green-200",
  yellow: "bg-amber-50 border-amber-200",
  red: "bg-red-50 border-red-200",
};
const SWATCH = {
  white: "bg-white",
  blue: "bg-blue-200",
  green: "bg-green-200",
  yellow: "bg-amber-200",
  red: "bg-red-200",
};
const BLANK = { title: "", body: "", color: "white", pinned: false, shared: false, remind_on: "" };
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const shortDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Admins: a notepad (private, or shared with the team). Employees: the shared notes as a notice board. */
export default function Notes() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data, error, reload, setData } = useAdminData("/admin/notes");
  const [editing, setEditing] = useState(null); // note being edited, or BLANK for a new one
  const [q, setQ] = useState("");

  const shown = (data ?? []).filter((n) => !q || `${n.title} ${n.body}`.toLowerCase().includes(q.toLowerCase()));
  const sorted = [...shown].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || (a.updated_at < b.updated_at ? 1 : -1),
  );

  const save = async (note) => {
    const body = { ...note, remind_on: note.remind_on || null };
    const saved = await api(note.id ? `/admin/notes/${note.id}` : "/admin/notes", {
      method: note.id ? "PUT" : "POST",
      body,
    });
    setData((list) => (note.id ? list.map((n) => (n.id === saved.id ? saved : n)) : [saved, ...list]));
    setEditing(null);
  };
  const remove = async (note) => {
    if (!window.confirm(`Delete "${note.title || "this note"}"?`)) return;
    await api(`/admin/notes/${note.id}`, { method: "DELETE" });
    setData((list) => list.filter((n) => n.id !== note.id));
  };
  const togglePin = (note) => save({ ...note, pinned: !note.pinned });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {isAdmin
            ? "Private notes are only for you. Shared notes also appear on every employee's notice board."
            : "Notes the admins have shared with the team."}
        </p>
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search notes</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search notes"
              className={`${field} w-56 pl-9`}
            />
          </label>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setEditing(BLANK)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Plus size={16} /> New note
            </button>
          )}
        </div>
      </div>

      {editing && !editing.id && <NoteEditor note={editing} onSave={save} onCancel={() => setEditing(null)} />}

      <ListState
        data={data}
        error={error}
        reload={reload}
        empty={isAdmin ? "No notes yet. Write your first one." : "Nothing on the notice board."}
      >
        {data && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sorted.map((n) =>
              editing?.id === n.id ? (
                <NoteEditor
                  key={n.id}
                  note={{ ...n, remind_on: n.remind_on ?? "" }}
                  onSave={save}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <article key={n.id} className={`flex flex-col rounded-xl border p-4 ${COLORS[n.color]}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900">{n.title || "Untitled"}</h2>
                    {n.pinned && <Pin size={15} className="shrink-0 text-blue-700" aria-label="Pinned" />}
                  </div>
                  {n.body && <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{n.body}</p>}
                  <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs text-slate-500">
                    {n.shared ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                        <Users size={13} /> Shared with team
                      </span>
                    ) : (
                      <span>Private</span>
                    )}
                    {n.remind_on && (
                      <span
                        className={`inline-flex items-center gap-1 ${n.remind_on <= istDate() ? "font-semibold text-red-600" : ""}`}
                      >
                        <BellRing size={13} /> {shortDate(n.remind_on)}
                      </span>
                    )}
                    {!n.mine && <span>by {n.owner_name}</span>}
                    {n.mine && (
                      <span className="ml-auto flex gap-1">
                        <IconBtn label={n.pinned ? "Unpin" : "Pin to top"} onClick={() => togglePin(n)}>
                          {n.pinned ? <PinOff size={15} /> : <Pin size={15} />}
                        </IconBtn>
                        <IconBtn label="Edit" onClick={() => setEditing(n)}>
                          <Pencil size={15} />
                        </IconBtn>
                        <IconBtn label="Delete" onClick={() => remove(n)}>
                          <Trash2 size={15} />
                        </IconBtn>
                      </span>
                    )}
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </ListState>
    </div>
  );
}

function IconBtn({ label, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-slate-900"
      {...props}
    >
      {children}
    </button>
  );
}

function NoteEditor({ note, onSave, onCancel }) {
  const [n, setN] = useState(note);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setN({ ...n, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSave(n);
    } catch (err) {
      setError(err.message || "Could not save the note.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`space-y-3 rounded-xl border-2 border-blue-300 p-4 ${COLORS[n.color]}`}>
      <input autoFocus className={field} placeholder="Title" maxLength={120} value={n.title} onChange={set("title")} />
      <textarea rows={5} className={field} placeholder="Write your note…" value={n.body} onChange={set("body")} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="flex items-center gap-1.5" role="radiogroup" aria-label="Colour">
          {Object.keys(SWATCH).map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={n.color === c}
              aria-label={c}
              onClick={() => setN({ ...n, color: c })}
              className={`h-6 w-6 rounded-full border ${SWATCH[c]} ${n.color === c ? "ring-2 ring-blue-600 ring-offset-1" : "border-slate-300"}`}
            />
          ))}
        </span>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={n.pinned} onChange={set("pinned")} className="h-4 w-4 accent-blue-700" /> Pin
        </label>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={n.shared} onChange={set("shared")} className="h-4 w-4 accent-blue-700" />
          <Share2 size={14} /> Share with team
        </label>
        <label className="flex items-center gap-1.5">
          Remind me on
          <input type="date" value={n.remind_on} onChange={set("remind_on")} className={`${field} w-auto py-1`} />
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save note"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
