import { randomUUID } from "node:crypto";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { galleryCategories, isGalleryCategory } from "@/lib/portfolio-content";
import { publishGalleryPhoto } from "../actions";
import { GalleryPhotoForm } from "./photo-form";

export default async function AddGalleryPhoto({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  if (!(await studioSession())) redirect("/admin/login");
  const { section } = await searchParams;
  const category = section && isGalleryCategory(section) ? section : "other";
  return <main className="admin-photo-page">
    <Link className="admin-back" href={`/admin/gallery?section=${category}`}><ArrowLeft size={16} aria-hidden="true" /> {galleryCategories[category]}</Link>
    <h1>Add photo</h1>
    <Link className="admin-back" href={`/admin/add-gallery/bulk?section=${category}`}>Upload multiple photos ↗</Link>
    <GalleryPhotoForm category={category} action={publishGalleryPhoto.bind(null, randomUUID())} />
  </main>;
}
