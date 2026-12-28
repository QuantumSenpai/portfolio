import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { AnimatedDetails } from "@/components/animated-details";
import { studioSession } from "@/lib/cms/auth";
import { cmsDatabase } from "@/lib/cms/db";
import { experiencePattern, type CmsEntry } from "@/lib/cms/entries";
import { saveExperience } from "../actions";
import { ExperienceForm } from "./form";

export default async function ExperiencePage() {
  if (!(await studioSession())) redirect("/admin/login");
  const { rows } = await cmsDatabase()!.query<CmsEntry>(
    "SELECT * FROM portfolio_entry WHERE kind='project' AND slug ~ $1 ORDER BY position DESC, slug DESC",
    [experiencePattern],
  );
  return <main className="studio-page">
    <header className="studio-page-heading">
      <div><h1>Experience</h1><p>Publish to the timeline and résumé together. New entries appear first.</p></div>
    </header>
    <ExperienceForm action={saveExperience.bind(null, randomUUID(), 0)} />
    {rows.length > 0 && <h2>Added in Studio</h2>}
    {rows.map(({ slug, draft, published, revision }) => (
      <AnimatedDetails key={slug} className="admin-disclosure studio-role"
        summary={<><span>{draft.title} · {draft.experience?.role}</span><small>{published ? "Published" : "Unpublished"}</small></>}>
        <ExperienceForm entry={draft} published={!!published} action={saveExperience.bind(null, slug.slice("studio-experience-".length), revision)} />
      </AnimatedDetails>
    ))}
  </main>;
}
