import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BrainCircuit, Cloud, Film, GraduationCap, MessageSquareText } from "lucide-react";
import { aboutSection, type ExperienceEntry } from "@/lib/data";
import { technologyGroups, technologyLinks } from "@/lib/technology";
import { Signature } from "./monogram";
import { HandNote } from "./hand-note";
import { AnimatedDetails } from "./animated-details";

const topicIcons = { text: MessageSquareText, brain: BrainCircuit, cloud: Cloud };

export function AboutChapter() {
  return (
    <section id="about" tabIndex={-1} className="about-panel" aria-labelledby="about-title">
      <div className="shell editorial-layout">
        <div className="about-aside">
          <div className="chapter-lockup"><h2 id="about-title" className="chapter-title">About<span>.</span></h2>
            <HandNote arrow>From West Bengal, India</HandNote>
          </div>
          <div className="about-education">
            <GraduationCap size={20} aria-hidden="true" />
            <div><h3>Education</h3><p>{aboutSection.education.line}</p></div>
          </div>
        </div>
        <div className="about-copy">
          <p>I’m Krishnendu Adak, a full-stack developer and video editor from West Bengal, India. I publish my work as Kisu Dev and Kyzenn.</p>
          <p>I build web apps with React, Next.js and TypeScript, and work on applied machine learning. I also edit YouTube videos and short-form reels, from the first cut to motion graphics.</p>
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

export function EditorialSections({ experiences }: { experiences: ExperienceEntry[] }) {
  return (
    <section id="experience" tabIndex={-1} className="experience-panel" aria-labelledby="experience-title">
      <div className="shell editorial-layout">
        <div className="chapter-lockup"><h2 id="experience-title" className="chapter-title">Experience<span>.</span></h2>
          <HandNote arrow>Research, editing & community</HandNote>
        </div>
        <ol className="experience-list">
          {experiences.map(item => (
            <li id={item.id} key={item.id} data-scroll-reveal
              data-featured={item.id === "nit-durgapur" || item.id === "ramkrishna" || undefined}>
              <span className="timeline-mark">
                {item.logo ? <Image src={item.logo} alt="" width={44} height={44} unoptimized />
                  : <Film size={18} aria-hidden="true" />}
              </span>
              <h3>{item.org}</h3>
              <p className="timeline-role">{item.role}</p>
              {(item.dates || item.location) && (
                <p className="timeline-date">{[item.dates, item.location].filter(Boolean).join(" · ")}</p>
              )}
              <p className="timeline-summary">{item.summary ?? item.bullets[0]}</p>
              {item.work && (
                <a href={item.work.url} className="home-action" aria-label={`${item.work.label} — ${item.org}`}
                  target="_blank" rel="noopener noreferrer">{item.work.label} <ArrowUpRight aria-hidden="true" /></a>
              )}
              {item.summary && (
                <AnimatedDetails className="editorial-details" id={item.id === "nit-durgapur" ? "research" : undefined}
                  summary={item.id === "nit-durgapur" ? "Research details" : "Role details"}>
                  <ul>{item.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
                </AnimatedDetails>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
