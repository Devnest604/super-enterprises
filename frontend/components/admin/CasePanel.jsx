"use client";

import { CheckCircle2, Clock, MessageCircle, Phone, RotateCcw, UserCheck } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { api } from "@/lib/api";
import { whatsappLink } from "@/lib/site";

import { Badge, dateTime, useAdminData } from "./ui";

export const CASE_STATUS = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800", color: "#eda100" },
  in_progress: { label: "In progress", className: "bg-violet-100 text-violet-800", color: "#6250d6" },
  closed: { label: "Closed", className: "bg-green-100 text-green-800", color: "#008300" },
};
export const CHANNELS = ["Phone call", "WhatsApp", "Email", "Office visit", "Other"];

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const btn =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50";
const primary = `${btn} bg-blue-700 text-white hover:bg-blue-800`;
const secondary = `${btn} border border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700`;

/** "2026-11-25T15:30" for a datetime-local input, in the browser's time. */
const toLocalInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export function CaseBadge({ follow }) {
  const s = CASE_STATUS[follow?.status ?? "pending"];
  return <Badge className={s.className}>{s.label}</Badge>;
}

/** When a follow-up is due: red if overdue, amber if today. */
export function DueLabel({ due }) {
  if (!due) return null;
  const d = new Date(due);
  const now = new Date();
  const overdue = d < now;
  const today = d.toDateString() === now.toDateString();
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold ${overdue ? "text-red-600" : today ? "text-amber-700" : "text-slate-600"}`}
    >
      <Clock size={13} /> {overdue ? "Overdue · " : today ? "Today · " : ""}
      {dateTime(due)}
    </span>
  );
}

/**
 * The follow-up for one enquiry or booking: who has it, the notes, the next
 * call-back time, and closing it (with how it was closed). `kind` is "leads"
 * or "bookings"; `onChange` receives the updated item.
 */
export default function CasePanel({ kind, item, onChange }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const f = item.follow ?? { status: "pending", notes: [] };
  const closed = f.status === "closed";
  const mine = f.assigned_id && user && f.assigned_id === user.id;
  const { data: team } = useAdminData("/admin/team");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState({ text: "", channel: "Phone call", due: "" });
  const [closing, setClosing] = useState(null); // { via, other, note } while the close form is open

  const act = async (path, body) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await api(`/admin/cases/${kind}/${item.id}/${path}`, { method: path === "due" ? "PUT" : "POST", body }));
      return true;
    } catch (e) {
      setError(e.message || "Could not save. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async (e) => {
    e.preventDefault();
    if (!note.text.trim()) return;
    const body = { text: note.text, channel: note.channel };
    if (note.due) body.due_at = new Date(note.due).toISOString();
    if (await act("notes", body)) setNote({ text: "", channel: note.channel, due: "" });
  };

  const close = async (e) => {
    e.preventDefault();
    if (await act("close", closing)) setClosing(null);
  };

  const waText = `Hello ${item.name.split(" ")[0]}, this is ${user?.name?.split(" ")[0] ?? "the team"} from Super Enterprises, Udupi.`;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      {/* Who has it, quick contact */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <CaseBadge follow={f} />
        <span className="flex items-center gap-1.5 text-sm text-slate-700">
          <UserCheck size={15} className="text-slate-500" />
          {f.assigned_name ? (
            <>
              Handled by <strong>{mine ? "you" : f.assigned_name}</strong>
            </>
          ) : (
            "Not taken yet"
          )}
        </span>
        {!closed && <DueLabel due={f.due_at} />}
        <span className="ml-auto flex gap-2">
          <a href={`tel:${item.phone}`} className={secondary}>
            <Phone size={14} /> Call
          </a>
          <a
            href={whatsappLink(waText, item.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1"))}
            target="_blank"
            rel="noopener noreferrer"
            className={secondary}
          >
            <MessageCircle size={14} /> WhatsApp
          </a>
        </span>
      </div>

      {!closed && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!mine && (isAdmin || !f.assigned_id) && (
            <button type="button" disabled={busy} onClick={() => act("take")} className={primary}>
              Take this
            </button>
          )}
          {isAdmin && team && (
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Assign to
              <select
                className={`${field} w-auto py-1.5`}
                value={f.assigned_id ?? ""}
                disabled={busy}
                onChange={(e) => act("assign", { user_id: e.target.value || null })}
              >
                <option value="">Nobody</option>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => setClosing({ via: "Phone call", other: "", note: "" })}
            className={`${secondary} ml-auto`}
          >
            <CheckCircle2 size={15} /> Close case
          </button>
        </div>
      )}

      {closed && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">
          <CheckCircle2 size={16} />
          <span>
            Closed by <strong>{f.closed_by_name}</strong> · {f.closed_via} · {dateTime(f.closed_at)}
          </span>
          {(isAdmin || f.closed_by_id === user?.id) && (
            <button type="button" disabled={busy} onClick={() => act("reopen")} className={`${secondary} ml-auto py-1`}>
              <RotateCcw size={14} /> Reopen
            </button>
          )}
        </div>
      )}

      {/* Close form */}
      {closing && (
        <form onSubmit={close} className="mt-3 space-y-3 rounded-lg border border-blue-200 bg-white p-4">
          <p className="text-sm font-semibold">How was it closed?</p>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={closing.via === c}
                onClick={() => setClosing({ ...closing, via: c })}
                className={`rounded-lg border px-3 py-1.5 text-sm ${closing.via === c ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-blue-600"}`}
              >
                {c}
              </button>
            ))}
          </div>
          {closing.via === "Other" && (
            <input
              autoFocus
              className={field}
              maxLength={80}
              placeholder="e.g. Closed in the WhatsApp group"
              value={closing.other}
              onChange={(e) => setClosing({ ...closing, other: e.target.value })}
            />
          )}
          <textarea
            rows={2}
            className={field}
            placeholder="Final note (optional), e.g. Booked Kerala for 12 Dec"
            value={closing.note}
            onChange={(e) => setClosing({ ...closing, note: e.target.value })}
          />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={primary}>
              Close case
            </button>
            <button type="button" onClick={() => setClosing(null)} className={secondary}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Notes */}
      {f.notes?.length > 0 && (
        <ol className="mt-4 space-y-2 border-l-2 border-slate-200 pl-4">
          {f.notes.map((n, i) => (
            <li key={i} className={n.system ? "text-xs text-slate-500" : "text-sm"}>
              <span className="font-semibold text-slate-800">{n.by_name}</span>
              <span className="text-slate-500">
                {" "}
                · {dateTime(n.at)}
                {n.channel && !n.system ? ` · ${n.channel}` : ""}
              </span>
              <p className={n.system ? "" : "mt-0.5 whitespace-pre-line text-slate-800"}>{n.text}</p>
            </li>
          ))}
        </ol>
      )}

      {!closed && (
        <form onSubmit={saveNote} className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <textarea
            rows={2}
            className={`${field} sm:col-span-2`}
            placeholder="What happened? e.g. Called, wants Kerala in December for 4 people"
            value={note.text}
            onChange={(e) => setNote({ ...note, text: e.target.value })}
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              className={`${field} w-auto`}
              value={note.channel}
              onChange={(e) => setNote({ ...note, channel: e.target.value })}
              aria-label="How"
            >
              {CHANNELS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Call back on
              <input
                type="datetime-local"
                className={`${field} w-auto`}
                value={note.due || toLocalInput(f.due_at)}
                onChange={(e) => setNote({ ...note, due: e.target.value })}
              />
            </label>
            {f.due_at && (
              <button
                type="button"
                disabled={busy}
                onClick={() => act("due", { due_at: null })}
                className="text-sm text-slate-500 underline hover:text-slate-800"
              >
                Clear call-back
              </button>
            )}
          </div>
          <button type="submit" disabled={busy || !note.text.trim()} className={`${primary} justify-center`}>
            Save note
          </button>
        </form>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
