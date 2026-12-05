import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { editPath, type CmsEntry } from "@/lib/cms/entries";
import type { GalleryCategory } from "@/lib/portfolio-content";
import { saveRank } from "./actions";
import { Submit } from "./admin-ui";

export function EntryList({ entries, section }: { entries: CmsEntry[]; section?: GalleryCategory }) {
  if (!entries.length) return <p className="admin-empty">No entries yet.</p>;
  return <ul className="studio-entries">{entries.map(({ kind, slug, draft, published, position, revision }) => {
    const changed = published && JSON.stringify(draft) !== JSON.stringify(published);
    return <li key={slug} className="studio-entry">
      <Link href={editPath(kind, slug)} prefetch={false} className="studio-entry-link">
        <span><strong>{draft.title}</strong><small>{changed ? "Edited draft" : published ? "Published" : "Draft"}</small></span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
      <form action={saveRank.bind(null, kind, slug, revision)} className="studio-rank">
        {section && <input type="hidden" name="section" value={section} />}
        <label>Rank <input type="number" name="rank" min={0} max={9999} required defaultValue={position} aria-label={`Rank for ${draft.title}`} /></label>
        <Submit className="button secondary studio-rank-save" label={`Save rank for ${draft.title}`} pendingLabel="…"><Check size={17} aria-hidden="true" /></Submit>
      </form>
    </li>;
  })}</ul>;
}
