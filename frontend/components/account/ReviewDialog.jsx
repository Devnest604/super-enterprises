"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Star, X } from "lucide-react";
import { useState } from "react";

import { inputClass } from "@/components/forms/fields";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** "Write a review" for a finished, confirmed trip. Calls onDone(review) with {rating, status}. */
export default function ReviewDialog({ booking, onDone }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setError("Choose a star rating");
    if (comment.trim().length < 20) return setError("Please write at least 20 characters about your trip");
    setBusy(true);
    setError(null);
    try {
      onDone(await api("/reviews", { method: "POST", body: { booking_id: booking.id, rating, title, comment } }));
      setOpen(false);
    } catch (err) {
      setError(err.message || "Could not send your review. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const shown = hover || rating;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" size="sm">
          <Star size={15} /> Write a review
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-7 shadow-2xl sm:p-9">
          <form onSubmit={submit} noValidate>
            <Dialog.Title className="text-3xl leading-tight">How was {booking.package.title}?</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-ink-muted">
              Your review appears on the package page with your first name and initial, after our team has checked it.
            </Dialog.Description>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium">Your rating</legend>
              <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer p-1" onMouseEnter={() => setHover(n)}>
                    <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
                    <span className="sr-only">
                      {n} star{n === 1 ? "" : "s"}, {WORDS[n]}
                    </span>
                    <Star
                      size={32}
                      aria-hidden="true"
                      className={`rounded transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-terracotta ${n <= shown ? "fill-brass text-brass" : "text-espresso/25"}`}
                    />
                  </label>
                ))}
                <span className="ml-2 text-sm text-ink-muted" aria-hidden="true">
                  {WORDS[shown]}
                </span>
              </div>
            </fieldset>

            <label className="mt-5 block text-sm font-medium">
              Title <span className="font-normal text-ink-muted">(optional)</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={inputClass} placeholder="e.g. Peaceful and well organised" />
            </label>
            <label className="mt-5 block text-sm font-medium">
              Your review
              <textarea
                rows={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1500}
                className={inputClass}
                placeholder="What did you enjoy? How were the hotels, guides and travel?"
              />
            </label>

            {error && <p className="mt-4 text-sm text-terracotta">{error}</p>}
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>
              {busy ? "Sending…" : "Send review"}
            </Button>
          </form>
          <Dialog.Close className="absolute right-4 top-4 rounded-full p-2 text-ink-muted transition hover:bg-sand hover:text-espresso" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
