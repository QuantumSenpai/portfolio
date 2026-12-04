import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/cms/auth";
import { editPath, listEntries } from "@/lib/cms/entries";
import { createEntry } from "./actions";
import { Notice } from "./notices";
import { SignOut, Submit } from "./admin-ui";

export default async function Admin({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  const { notice } = await searchParams;
  const entries = await listEntries();
  return <main>
    <header className="admin-bar"><h1>Portfolio content</h1><SignOut /></header>
    <Notice code={notice} />
    <section className="admin-panel" aria-labelledby="create-heading">
      <h2 id="create-heading">New entry</h2>
      <form className="admin-form admin-row" action={createEntry}>
        <label>Type<select name="kind"><option value="project">Project</option><option value="gallery">Gallery item</option></select></label>
        <label>Title<input name="title" required maxLength={100} /></label>
        <label>URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} placeholder="my-project" /></label>
        <Submit>Create draft</Submit>
      </form>
    </section>
    {(["project", "gallery"] as const).map(kind => {
      const collection = entries.filter(entry => entry.kind === kind);
      return <section className="admin-panel" key={kind} aria-labelledby={`collection-${kind}`}>
        <h2 id={`collection-${kind}`}>{kind === "project" ? "Projects" : "Gallery"}</h2>
        {collection.length
          ? <ul className="admin-entries">{collection.map(entry => <li key={entry.slug}>
              <Link href={editPath(kind, entry.slug)}>{entry.draft.title}</Link>
              <span>{entry.published ? "Published" : "Draft"} · Position {entry.position}</span>
            </li>)}</ul>
          : <p>No entries yet.</p>}
      </section>;
    })}
  </main>;
}
