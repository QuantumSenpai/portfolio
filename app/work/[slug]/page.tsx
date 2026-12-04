import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { projects } from "@/lib/data";
import { getPortfolio } from "@/lib/cms-public";
import { canonical, ogSize } from "@/lib/seo";
import { MediaViewer } from "@/components/media-viewer";
import { caseStudies } from "@/lib/case-studies";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { EngineeringArtifact } from "@/components/engineering-artifact";
import { folders, isFolderSlug } from "@/lib/folders";
import type { CSSProperties } from "react";
import { ProjectLinks, ProjectMedia } from "@/components/project-media";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.filter((project) => project.featured).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getPortfolio();
  const project = projects.find(item => item.slug === slug && item.featured);
  if (!project) return { robots: { index: false, follow: false } };
  const path = `/work/${slug}`;
  const title = `${project.title} · Krishnendu Adak`;
  const description = project.description.length > 165 ? `${project.description.slice(0, 162).trimEnd()}…` : project.description;
  const image = { url: `${path}/opengraph-image`, ...ogSize, alt: project.title };
  return {
    title, description, alternates: { canonical: canonical(path) },
    openGraph: { title, description, url: canonical(path), images: [image], type: "article" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const { projects: published } = await getPortfolio();
  const project = published.find((item) => item.slug === slug && item.featured);
  if (!project) notFound();
  const study = caseStudies[slug];
  const folder = isFolderSlug(slug) ? folders[slug] : null;
  return (
    <>
      <Nav />
      <main id="main" className="shell section subpage" tabIndex={-1}>
        <Link prefetch={false} className="text-link" href="/#work"><ArrowLeft /> Selected projects</Link>
        <header className="case-header" style={{ "--case-stock": folder?.stock } as CSSProperties}>
          {(project.year || project.status) && <p className="eyebrow">{[project.year, project.status].filter(Boolean).join(" / ")}</p>}
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <p className="tech">{project.tags.join(" / ")}</p>
          <ProjectLinks project={project} caseLink={false} />
        </header>
        <div className={folder ? "case-exhibits" : "case-media"}>
          {isFolderSlug(slug) && <EngineeringArtifact slug={slug} />}
          {project.preview && <ProjectMedia project={project} />}
        </div>
        {project.media.length > 0 && <section className="case-body" aria-labelledby="case-images-title">
          <h2 id="case-images-title">Project images</h2>
          <div className="case-images">{project.media.map(image =>
            <MediaViewer {...image} key={image.src} unoptimized={Boolean(image.objectId)} />)}</div>
        </section>}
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
