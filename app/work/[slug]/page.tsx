import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { projects } from "@/lib/data";
import { caseStudies } from "@/lib/case-studies";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { EngineeringArtifact } from "@/components/engineering-artifact";
import { folders, isFolderSlug } from "@/lib/folders";
import type { CSSProperties } from "react";
import { ProjectLinks, ProjectMedia } from "@/components/project-media";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.filter((project) => project.featured).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug && item.featured);
  return project ? { title: `${project.title} — Krishnendu Adak`, description: project.description } : {};
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug && item.featured);
  if (!project) notFound();
  const study = caseStudies[slug];
  const folder = isFolderSlug(slug) ? folders[slug] : null;
  return (
    <>
      <Nav />
      <main id="main" className="shell section subpage" tabIndex={-1}>
        <Link className="text-link" href="/#work"><ArrowLeft /> Selected work</Link>
        <header className="case-header" style={{ "--case-stock": folder?.stock } as CSSProperties}>
          <p className="eyebrow">{project.year}{project.status && ` / ${project.status}`}</p>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <p className="tech">{project.tags.join(" / ")}</p>
          <ProjectLinks project={project} caseLink={false} />
        </header>
        <div className={folder ? "case-exhibits" : "case-media"}>
          {isFolderSlug(slug) && <EngineeringArtifact slug={slug} />}
          <ProjectMedia project={project} />
        </div>
        <div className="case-body">
          {study ? Object.entries(study).map(([heading, body]) => (
            <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
          )) : (
            <section><h2>Project record</h2><p>{project.role}. See the linked repository and demo where available for implementation details.</p></section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
