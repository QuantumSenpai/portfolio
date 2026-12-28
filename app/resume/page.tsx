import type { Metadata } from "next";
import { aboutSection, email, githubSection, socials } from "@/lib/data";
import { getPortfolio } from "@/lib/cms-public";
import { Nav } from "@/components/nav";
import { canonical } from "@/lib/seo";
import { Footer } from "@/components/footer";

const title = "Résumé · Krishnendu Adak";
const description = "Education, research, and post-production experience of Krishnendu Adak.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: canonical("/resume") },
  openGraph: { title, description, url: canonical("/resume"), images: [canonical("/opengraph-image")] },
  twitter: { card: "summary_large_image", title, description, images: [canonical("/opengraph-image")] },
};

export default async function ResumePage() {
  const { experiences } = await getPortfolio();
  return (
    <>
      <Nav />
      <main id="main" className="shell section subpage" tabIndex={-1}>
        <header className="case-header">
          <p className="eyebrow">Resume</p>
          <h1>{aboutSection.portrait.name}</h1>
          <div className="actions">
            <a className="text-link" href={`mailto:${email}`}>Email</a>
            <a className="text-link" href={githubSection.profileUrl}>GitHub</a>
            {socials.filter(({ label }) => label === "LinkedIn").map(({ label, url }) => <a key={url} className="text-link" href={url}>{label}</a>)}
          </div>
        </header>
        <div className="case-body">
          <section><h2>Education</h2><p>{aboutSection.education.line}</p></section>
          {experiences.map(entry => (
            <section key={entry.id}>
              <h2>{entry.org}</h2>
              <p>{entry.role}</p>
              {entry.dates && <p className="eyebrow">{entry.dates}</p>}
              <ul>{entry.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
              {entry.work && <a className="text-link" href={entry.work.url}>{entry.work.label} ↗</a>}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
