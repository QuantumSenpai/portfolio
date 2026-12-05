import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasOwnerSession } from "@/lib/cms/auth";
import { galleryCategories, isGalleryCategory } from "@/lib/portfolio-content";
import { publishGalleryPhoto } from "../actions";
import { GalleryPhotoForm } from "./photo-form";

export default async function AddGalleryPhoto({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  const { section } = await searchParams;
  const category = section && isGalleryCategory(section) ? section : "other";
  return <main className="admin-photo-page">
    <Link className="admin-back" href={`/admin#gallery-${category}`}><ArrowLeft size={16} aria-hidden="true" /> {galleryCategories[category]}</Link>
    <h1>Add photo</h1>
    <GalleryPhotoForm category={category} action={publishGalleryPhoto.bind(null, randomUUID())} />
  </main>;
}
