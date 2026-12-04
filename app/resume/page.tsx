import type { Metadata } from "next";
import { aboutSection, email, experiences, githubSection, socials } from "@/lib/data";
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

export default function ResumePage() {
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
          {experiences.map((entry) => <section key={entry.id}><p className="eyebrow">{entry.dates}</p><h2>{entry.role}</h2><p>{entry.org}</p><ul>{entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></section>)}
        </div>
      </main>
      <Footer />
    </>
  );
}
