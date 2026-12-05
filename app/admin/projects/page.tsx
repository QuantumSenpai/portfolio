import Link from "next/link";
import { redirect } from "next/navigation";
import { GitBranch, Plus } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { listEntries } from "@/lib/cms/entries";
import { getSelectedRepository } from "@/lib/cms/repository";
import { saveRepository } from "../actions";
import { Submit } from "../admin-ui";
import { EntryList } from "../entry-list";
import { Notice } from "../notices";

export default async function Projects({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await studioSession())) redirect("/admin/login");
  const [{ notice }, entries, repository] = await Promise.all([searchParams, listEntries("project"), getSelectedRepository()]);
  return <main className="studio-page">
    <header className="studio-page-heading">
      <div><h1>Projects</h1><p>Lower ranks appear first within each group.</p></div>
      <Link className="button primary" href="/admin/projects/new"><Plus size={19} aria-hidden="true" /> New project</Link>
    </header>
    <Notice code={notice} />
    <section className="admin-panel" aria-labelledby="studio-work">
      <h2 id="studio-work">Portfolio projects</h2>
      <EntryList entries={entries} />
    </section>
    <section className="admin-panel" id="integration" aria-labelledby="studio-repository">
      <h2 id="studio-repository"><GitBranch size={20} aria-hidden="true" /> Current GitHub project</h2>
      <form className="admin-form admin-repo-form" action={saveRepository}>
        <label>Repository URL <small>Leave blank to hide the homepage card.</small><input name="repository" defaultValue={repository} placeholder="owner/repo" maxLength={300} /></label>
        <Submit>Update project</Submit>
      </form>
    </section>
  </main>;
}
