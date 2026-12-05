import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/cms/auth";
import { editPath, listEntries } from "@/lib/cms/entries";
import { getSelectedRepository } from "@/lib/cms/repository";
import { galleryCategories, galleryCategory } from "@/lib/portfolio-content";
import { ArrowUpRight, FolderGit2, GitBranch, Images, Plus } from "lucide-react";
import { createEntry, saveRepository } from "./actions";
import { Notice } from "./notices";
import { SignOut, Submit } from "./admin-ui";

export default async function Admin({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  const { notice } = await searchParams;
  const [entries, repository] = await Promise.all([listEntries(), getSelectedRepository()]);
  const live = entries.filter(entry => entry.published).length;
  return <main className="admin-dashboard">
    <aside className="admin-sidebar">
      <nav aria-label="Content sections">
        <a href="#new-entry"><Plus size={17} aria-hidden="true" /> New entry</a>
        <a href="#projects"><FolderGit2 size={17} aria-hidden="true" /> Projects</a>
        <a href="#gallery"><Images size={17} aria-hidden="true" /> Gallery</a>
        <a href="#integration"><GitBranch size={17} aria-hidden="true" /> GitHub</a>
      </nav>
    </aside>
    <div className="admin-content">
    <header className="admin-bar">
      <div><h1>Portfolio content</h1><p>{live} published · {entries.length - live} drafts</p></div>
      <SignOut />
    </header>
    <Notice code={notice} />
    <section className="admin-panel" id="new-entry" aria-labelledby="create-heading">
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
      return <section className="admin-panel admin-collection" id={kind === "project" ? "projects" : "gallery"} key={kind} aria-labelledby={`collection-${kind}`}>
        <h2 id={`collection-${kind}`}>{kind === "project" ? "Projects" : "Gallery"}</h2>
        {collection.length
          ? <ul className="admin-entries">{collection.map(entry => {
              const changed = entry.published && (JSON.stringify(entry.draft) !== JSON.stringify(entry.published));
              return <li key={entry.slug}>
                <Link href={editPath(kind, entry.slug)}>
                  <div><strong>{entry.draft.title}</strong><small>{kind === "gallery" ? galleryCategories[galleryCategory(entry.slug, entry.draft)] : entry.slug}</small></div>
                  <span className="admin-entry-meta">
                    <span className={`admin-status${entry.published && !changed ? " is-live" : ""}`}>
                      {changed ? "Edited draft" : entry.published ? "Published" : "Draft"}
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                </Link>
              </li>;
            })}</ul>
          : <p>No entries yet.</p>}
      </section>;
    })}
    <section className="admin-panel" id="integration" aria-labelledby="integration-heading">
      <h2 id="integration-heading">Current GitHub project</h2>
      <form className="admin-form admin-repo-form" action={saveRepository}>
        <label>Public GitHub repository
          <small>Shows the selected repo and its latest push on your homepage. Clear the field to hide it.</small>
          <input name="repository" defaultValue={repository} placeholder="https://github.com/owner/repo" maxLength={300} />
        </label>
        <Submit>Update project</Submit>
      </form>
    </section>
    </div>
  </main>;
}
