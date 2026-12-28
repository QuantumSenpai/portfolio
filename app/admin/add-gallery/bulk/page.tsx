import { redirect } from "next/navigation";
import { studioSession } from "@/lib/cms/auth";
import "@/public/admin/bulk-upload.css";
import BulkAddGallery from "./bulk-form";

export default async function BulkGalleryPage() {
  if (!(await studioSession())) redirect("/admin/login");
  return <BulkAddGallery />;
}
