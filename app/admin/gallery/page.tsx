import Link from "next/link";
import { redirect } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { listEntries } from "@/lib/cms/entries";
import { galleryCategories, galleryCategory, isGalleryCategory, type GalleryCategory } from "@/lib/portfolio-content";
import { EntryList } from "../entry-list";
import { Notice } from "../notices";

type Props = { searchParams: Promise<{ notice?: string; section?: string }> };

export default async function Gallery({ searchParams }: Props) {
  if (!(await studioSession())) redirect("/admin/login");
  const [{ notice, section }, entries] = await Promise.all([searchParams, listEntries("gallery")]);
  const sections = Object.keys(galleryCategories) as GalleryCategory[];
  const category = section && isGalleryCategory(section) ? section : sections[0];
  return <main className="studio-page">
    <header className="studio-page-heading">
      <div><h1>Gallery</h1><p>Lower ranks appear first.</p></div>
      <Link className="button primary" href={`/admin/add-gallery?section=${category}`} aria-label={`Add photo to ${galleryCategories[category]}`}>
        <ImagePlus size={19} aria-hidden="true" /> Add photo
      </Link>
    </header>
    <nav className="studio-sections" aria-label="Gallery sections">
      {sections.map(item => <Link key={item} href={`/admin/gallery?section=${item}`} aria-current={category === item ? "page" : undefined} scroll={false}>
        {galleryCategories[item]}
      </Link>)}
    </nav>
    <Notice code={notice} />
    <section className="admin-panel" aria-label={galleryCategories[category]} key={category}>
      <EntryList section={category} entries={entries.filter(entry => galleryCategory(entry.slug, entry.draft) === category)} />
    </section>
  </main>;
}
