"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function ProjectForm({ action }: { action: (form: FormData) => Promise<string | null> }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, button ?? undefined);
    const draft = form.get("intent") === "draft";
    busy.current = true;
    setPending(true);
    setMessage("");
    try {
      const error = await action(form);
      if (!error) {
        router.replace(`/admin/projects?notice=${draft ? "saved" : "published"}`);
        return;
      }
      setMessage(error);
    } catch {
      setMessage("Couldn't save the project. Please try again.");
    }
    busy.current = false;
    setPending(false);
  }

  return <form className="admin-panel admin-form admin-photo-form" onSubmit={submit}>
    <label>Project name<input name="title" maxLength={100} required /></label>
    <label>GitHub repository <small>GitHub link or owner/repo</small><input name="repository" placeholder="owner/repo" maxLength={300} /></label>
    <label>Description<textarea name="description" rows={4} maxLength={3000} required /></label>
    <label>Live URL <small>Optional</small><input type="url" name="liveUrl" maxLength={1000} /></label>
    <label>Rank <small>Leave blank to place it last.</small><input name="rank" type="number" min={0} max={9999} /></label>
    <label className="admin-check"><input type="checkbox" name="selected" defaultChecked /> Show in selected work</label>
    <label className="admin-check"><input type="checkbox" name="caseStudy" defaultChecked /> Enable case study</label>
    {message && <p role="alert">{message}</p>}
    <div className="actions">
      <button className="button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Publish"} <ArrowUpRight size={17} aria-hidden="true" /></button>
      <button className="button secondary" type="submit" name="intent" value="draft" disabled={pending}>Save draft</button>
    </div>
  </form>;
}
