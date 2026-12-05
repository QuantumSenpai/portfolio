import { randomUUID } from "node:crypto";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { publishProject } from "../../actions";
import { ProjectForm } from "./project-form";

export default async function NewProject() {
  if (!(await studioSession())) redirect("/admin/login");
  return <main className="admin-photo-page">
    <Link className="admin-back" href="/admin/projects"><ChevronLeft size={19} aria-hidden="true" /> Projects</Link>
    <h1>New project</h1>
    <ProjectForm action={publishProject.bind(null, randomUUID())} />
  </main>;
}
