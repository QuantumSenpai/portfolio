"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, ArrowUpRight } from "lucide-react";
import type { ContentDocument } from "@/lib/portfolio-content";

export function ExperienceForm({ action, entry, published }: {
  action: (form: FormData) => Promise<string | null>;
  entry?: ContentDocument;
  published?: boolean;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || refreshing) return;
    const form = event.currentTarget;
    const data = new FormData(form, (event.nativeEvent as SubmitEvent).submitter ?? undefined);
    const hide = data.get("intent") === "unpublish";
    setPending(hide ? "Unpublishing…" : "Publishing…");
    setError("");
    setNotice("");
    try {
      const failure = await action(data);
      if (failure) return setError(failure);
      if (!entry) form.reset();
      startRefresh(() => router.refresh());
      setNotice(hide ? "Removed from the timeline and résumé." : "Published to the timeline and résumé.");
    } catch {
      setError("Couldn’t confirm the change. Check your connection and reload before retrying.");
    } finally {
      setPending("");
    }
  }

  return <form className="admin-panel admin-form studio-experience" onSubmit={submit} onInput={() => setNotice("")}>
    {!entry && <h2>New experience</h2>}
    <label>Organization or client<input name="org" defaultValue={entry?.title} maxLength={120} required /></label>
    <label>Role<input name="role" defaultValue={entry?.experience?.role} maxLength={120} required /></label>
    <label>Dates (optional)<input name="dates" defaultValue={entry?.experience?.dates} maxLength={70} /></label>
    <label>Work link (optional)<input name="url" type="url" placeholder="https://" defaultValue={entry?.liveUrl} maxLength={1000} /></label>
    <label>Description<textarea name="description" rows={3} defaultValue={entry?.description} maxLength={1000} required /></label>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status"><Check size={17} aria-hidden="true" /> {notice}</p>}
    <div className="actions">
      <button className="button primary" name="intent" value="publish" disabled={!!pending || refreshing} aria-busy={!!pending}>
        {pending || (published ? "Publish changes" : "Publish")} <ArrowUpRight aria-hidden="true" />
      </button>
      {published && <button className="button secondary" name="intent" value="unpublish" disabled={!!pending || refreshing}>Unpublish</button>}
    </div>
  </form>;
}
