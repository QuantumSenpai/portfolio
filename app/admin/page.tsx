import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/cms/auth";
import { editPath, listEntries, type CmsEntry } from "@/lib/cms/entries";
import { getSelectedRepository } from "@/lib/cms/repository";
import { galleryCategories, galleryCategory, type GalleryCategory } from "@/lib/portfolio-content";
import { ArrowUpRight, FolderGit2, GitBranch, Images, Plus } from "lucide-react";
import { createEntry, saveRepository } from "./actions";
import { Notice } from "./notices";
import { SignOut, Submit } from "./admin-ui";

function EntryList({ entries }: { entries: CmsEntry[] }) {
  if (!entries.length) return <p className="admin-empty">No entries yet.</p>;
  return <ul className="admin-entries">{entries.map(({ kind, slug, draft, published }) => {
    const changed = published && JSON.stringify(draft) !== JSON.stringify(published);
    return <li key={slug}>
      <Link href={editPath(kind, slug)} prefetch={false}>
        <strong>{draft.title}</strong>
        <span className="admin-entry-meta">
          <span className={`admin-status${published && !changed ? " is-live" : ""}`}>
            {changed ? "Edited draft" : published ? "Published" : "Draft"}
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </span>
      </Link>
    </li>;
  })}</ul>;
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ notice?: string; section?: string }> }) {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  const { notice, section } = await searchParams;
  const [entries, repository] = await Promise.all([listEntries(), getSelectedRepository()]);
  const live = entries.filter(entry => entry.published).length;
  const projects = entries.filter(entry => entry.kind === "project");
  const gallery = entries.filter(entry => entry.kind === "gallery");
  return <main className="admin-dashboard">
    <aside className="admin-sidebar">
      <nav aria-label="Content sections">
        <a href="#new-entry"><Plus size={17} aria-hidden="true" /> New project</a>
        <a href="#projects"><FolderGit2 size={17} aria-hidden="true" /> Projects</a>
        <a href="#gallery"><Images size={17} aria-hidden="true" /> Gallery</a>
        <a href="#integration"><GitBranch size={17} aria-hidden="true" /> GitHub</a>
      </nav>
    </aside>
    <div className="admin-content">
    <header className="admin-bar">
      <div><h1>Portfolio</h1><p>{live} published · {entries.length - live} drafts</p></div>
      <SignOut />
    </header>
    {!section && <Notice code={notice} />}
    <section className="admin-panel" id="new-entry" aria-labelledby="create-heading">
      <h2 id="create-heading">New project</h2>
      <form className="admin-form admin-row" action={createEntry}>
        <input type="hidden" name="kind" value="project" />
        <label>Title<input name="title" required maxLength={100} /></label>
        <Submit>Create draft</Submit>
      </form>
    </section>
    <section className="admin-panel admin-collection" id="projects" aria-labelledby="collection-project">
      <h2 id="collection-project">Projects</h2>
      <EntryList entries={projects} />
    </section>
    <section className="admin-panel admin-collection" id="gallery" aria-labelledby="collection-gallery">
      <h2 id="collection-gallery">Gallery</h2>
      <div className="admin-gallery-sections">
        {(Object.keys(galleryCategories) as GalleryCategory[]).map(category => (
          <section key={category} id={`gallery-${category}`} aria-labelledby={`heading-${category}`}>
            <div className="admin-gallery-heading">
              <h3 id={`heading-${category}`}>{galleryCategories[category]}</h3>
              <Link className="button secondary" href={`/admin/add-gallery?section=${category}`} aria-label={`Add photo to ${galleryCategories[category]}`}>
                <Plus size={16} aria-hidden="true" /> Add photo
              </Link>
            </div>
            {section === category && <Notice code={notice} />}
            <EntryList entries={gallery.filter(entry => galleryCategory(entry.slug, entry.draft) === category)} />
          </section>
        ))}
      </div>
    </section>
    <section className="admin-panel" id="integration" aria-labelledby="integration-heading">
      <h2 id="integration-heading">Current GitHub project</h2>
      <form className="admin-form admin-repo-form" action={saveRepository}>
        <label>Repository URL
          <small>Leave blank to hide the homepage card.</small>
          <input name="repository" defaultValue={repository} placeholder="https://github.com/owner/repo" maxLength={300} />
        </label>
        <Submit>Update project</Submit>
      </form>
    </section>
    </div>
  </main>;
}
