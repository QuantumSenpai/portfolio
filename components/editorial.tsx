import { Signature } from "./monogram";
import Link from "next/link";
import Image from "next/image";
import { techIndex } from "@/lib/technology";
import { ArrowRight } from "lucide-react";
import { aboutSection, experiences, projects } from "@/lib/data";

const expertise = [
  ["Software Engineering", "Full-stack applications, API design, and interfaces that make complex workflows easier to use."],
  ["AI and Machine Learning", "Applied classification, explainable scoring, and the services that put models to work."],
  ["Cybersecurity", "An interest in application security, access control, and the boundaries between services."],
  ["Cloud Infrastructure", "Self-hosted storage and compute, deployment tooling, and local-first infrastructure."],
  ["Distributed Systems", "Exploring scheduling and coordination across machines that can join and leave a cluster."],
  ["Developer Tooling", "Command-line interfaces and small utilities that reduce friction in everyday workflows."],
];

export function EditorialSections() {
  const building = projects.filter(({ slug }) => slug === "kamui-cloud" || slug === "orbit");
  return (
    <>
      <section id="about" tabIndex={-1} className="section about-panel" aria-labelledby="about-title">
        <div className="shell about-layout">
          <div className="about-copy">
            <p className="eyebrow">A little about me</p>
            <h2 id="about-title">Hi, I’m Kisu.</h2>
            <p>I’m Krishnendu Adak, a B.Tech Computer Science and Engineering student at Adamas University in Barasat. I publish work as Kyzenn.</p>
            <p>I build software and developer tools while exploring AI/ML, cloud computing, and distributed systems. When I’m away from the code editor, I make motion designs and video edits.</p>
            <p>I learn best by making something someone can try, then improving it after watching them use it.</p>
            <Signature />
          </div>
          <figure className="about-portrait">
            <Image src={aboutSection.portrait.src} alt={aboutSection.portrait.alt} width={600} height={600} sizes="(max-width:760px) 70vw, 365px" />
            <figcaption>Krishnendu Adak · West Bengal, India</figcaption>
          </figure>
        </div>
      </section>
      <section id="expertise" tabIndex={-1} className="shell section editorial-split" aria-labelledby="expertise-title">
        <div><p className="eyebrow">Areas of practice</p><h2 id="expertise-title">Engineering<br />expertise</h2></div>
        <ol className="expertise-list" id="skills">
          {expertise.map(([title, description], index) => (
            <li key={title}><span className="tech">{String(index + 1).padStart(2, "0")}</span><details><summary>{title}</summary><p>{description}</p></details></li>
          ))}
        </ol>
      </section>
      <div className="shell technology-index" id="technology-index">
        <details>
          <summary>Complete technology index</summary>
          <div className="technology-index-grid">
            {techIndex.map(({ name, groups }) => (
              <section key={name}>
                <h3>{name}</h3>
                <dl>{groups.map(([label, items]) => <div key={label}><dt>{label}</dt><dd>{items}</dd></div>)}</dl>
              </section>
            ))}
          </div>
        </details>
      </div>
      <section id="experience" tabIndex={-1} className="section journey-panel" aria-labelledby="journey-title">
        <div className="shell editorial-split">
          <div><p className="eyebrow">The journey so far</p><h2 id="journey-title">Experience<br />&amp; education</h2></div>
          <ol className="timeline">
            <li><p className="tech">2026–2028</p><h3>Adamas University</h3><p>{aboutSection.education.line.split(", ")[0]} · Barasat</p></li>
            <li><p className="tech">2026</p><h3>Smart India Hackathon project</h3><p>Frontend development for the DESILFHURIZERS project.</p><Link className="text-link" href="/work/desulpherisers-site">Project record <ArrowRight /></Link></li>
            {experiences.map((item) => (
              <li id={item.id} key={item.id}>
                <p className="tech">{item.dates}</p><h3>{item.role}</h3><p>{item.org}{item.location && ` · ${item.location}`}</p>
                <details><summary>Role details</summary>{item.summary && <p>{item.summary}</p>}<ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></details>
              </li>
            ))}

          </ol>
        </div>
      </section>
      <section id="building" className="shell section" aria-labelledby="building-title">
        <div className="section-head"><div><p className="eyebrow">From my notebook</p><h2 id="building-title">Currently building</h2></div></div>
        <ul className="journal-list">
          {building.map((project) => (
            <li key={project.slug}>
              <Link href={`/work/${project.slug}`}>
                <strong>{project.title}</strong>
                <span>{project.slug === "kamui-cloud" ? "Local-network compute and node coordination" : "Browser-local workspace and résumé tooling"}</span>
                <span className="tech">{project.status}</span><ArrowRight />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
