import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BrainCircuit, Cloud, Film, GraduationCap, MessageSquareText, Play } from "lucide-react";
import { aboutSection, experiences } from "@/lib/data";
import { technologyGroups, technologyLinks } from "@/lib/technology";
import type { PortfolioProject } from "@/lib/portfolio-content";
import { Signature } from "./monogram";
import { HandNote } from "./hand-note";
import { ExperienceTimeline } from "./experience-motion";
import { AnimatedDetails } from "./animated-details";

const recentProjects = [
  { summary: "Local-network compute", mark: "/work/kamui-mark.webp", slug: "kamui-cloud" },
  { summary: "Browser-local workspace", mark: "/work/orbit.svg", slug: "orbit" },
] as const;

const topicIcons = { text: MessageSquareText, brain: BrainCircuit, cloud: Cloud };

export function AboutChapter({ projects }: { projects: PortfolioProject[] }) {
  const highlights = recentProjects.flatMap(item => {
    const project = projects.find(project => project.slug === item.slug && project.featured);
    return project ? [{ ...item, title: project.title }] : [];
  });
  return (
    <section id="about" tabIndex={-1} className="about-panel" aria-labelledby="about-title">
      <div className="shell editorial-layout">
        <div className="about-aside">
          <div className="chapter-lockup"><h2 id="about-title" className="chapter-title">About<span>.</span></h2>
            <HandNote arrow>From West Bengal, India</HandNote>
          </div>
          {highlights.length > 0 && <div className="about-projects" id="building">
            <h3>Recent builds</h3>
            {highlights.map(project => (
              <Link href={`/work/${project.slug}`} prefetch={false} key={project.slug}>
                <Image src={project.mark} alt="" width={38} height={38} />
                <span><strong>{project.title}</strong><small>{project.summary}</small></span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>}
          <div className="about-education">
            <GraduationCap size={20} aria-hidden="true" />
            <div><h3>Education</h3><p>{aboutSection.education.line}</p></div>
          </div>
        </div>
        <div className="about-copy">
          <p>I’m Krishnendu Adak, a full-stack developer and video editor from West Bengal, India. I publish my work as Kisu Dev and Kyzenn.</p>
          <p>I build full-stack applications, work on applied machine learning, and make tools for developers. I also edit video and design motion graphics.</p>
          <div className="about-signoff"><Signature /><Link className="home-action" prefetch={false} href="/resume">View résumé <ArrowUpRight aria-hidden="true" /></Link></div>
        </div>
        <section className="about-toolkit" id="expertise" tabIndex={-1} aria-label="Technology stack">
          <div id="technology-index">
            <div className="toolkit-groups" id="skills">
              {technologyGroups.map(({ label, tools }) => (
                <div className="toolkit-group" data-scroll-reveal key={label}>
                  <h3>{label}</h3>
                  <ul aria-label={label}>
                    {tools.map(([name, icon]) => {
                      const TopicIcon = topicIcons[icon as keyof typeof topicIcons];
                      return (
                        <li key={name}>
                          <a href={technologyLinks[name]} target="_blank" rel="noopener noreferrer">
                            {TopicIcon
                              ? <TopicIcon className="toolkit-mark" aria-hidden="true" />
                              : <Image className="toolkit-mark" src={`/technology/${icon}`} alt="" width={21} height={21} />}
                            {name}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

export function EditorialSections() {
  return (
    <section id="experience" tabIndex={-1} className="experience-panel" aria-labelledby="experience-title">
      <div className="shell editorial-layout">
        <div className="chapter-lockup"><h2 id="experience-title" className="chapter-title">Experience<span>.</span></h2>
          <HandNote arrow>Research &amp; video production</HandNote>
        </div>
        <ExperienceTimeline>
          {experiences.map((item) => (
            <li id={item.id} key={item.id}>
              <span className="timeline-mark">
                {item.id === "nit-durgapur"
                  ? <Image src="/journey/nit-durgapur-emblem.webp" alt="" width={36} height={36} />
                  : item.id === "investor-insights" ? <Play size={17} aria-hidden="true" /> : <Film size={17} aria-hidden="true" />}
              </span>
              <p className="timeline-date">{item.dates}</p>
              <h3>{item.role}</h3>
              <p>{item.org}{item.location && ` · ${item.location}`}</p>
              <AnimatedDetails className="editorial-details" id={item.id === "nit-durgapur" ? "research" : undefined}
                summary={item.id === "nit-durgapur" ? "Research details" : "Role details"}>
                <div className="experience-detail-body">
                {item.summary && <p>{item.summary}</p>}
                <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                {item.id === "nit-durgapur" && <Link prefetch={false} className="home-action" href="/work/alzheimers-mri-classifier">Research case study <ArrowUpRight aria-hidden="true" /></Link>}
                </div>
              </AnimatedDetails>
            </li>
          ))}
        </ExperienceTimeline>
      </div>
    </section>
  );
}
