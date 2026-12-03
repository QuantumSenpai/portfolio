import { Suspense } from "react";
import { getGithubActivity } from "@/lib/github";
import { githubSection } from "@/lib/data";
import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { Work } from "@/components/work";
import { EditorialSections } from "@/components/editorial";
import { GitHubActivity } from "@/components/github-activity";
import { Reel } from "@/components/reel";
import { Contact } from "@/components/contact";
import { CinematicStory } from "@/components/cinematic-story";
import { RecoveredWork } from "@/components/recovered-work";
import { PersonalArchive } from "@/components/personal-archive";
import { Footer } from "@/components/footer";

async function Activity() {
  const activity = await getGithubActivity();
  return activity ? <GitHubActivity activity={activity} /> : (
    <p className="contrib-unavailable">Contribution data is currently unavailable. <a className="text-link" href={githubSection.profileUrl}>View on GitHub</a></p>
  );
}

export default function Home() {
  return (
    <CinematicStory>
      <Nav home />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Work />
        <EditorialSections />
        <RecoveredWork />
        <section className="shell section contributions-panel" id="github" aria-labelledby="contributions-title">
          <p className="eyebrow">Open-source activity</p><h2 id="contributions-title">On GitHub.</h2>
          <Suspense fallback={<p>Loading contribution data…</p>}><Activity /></Suspense>
        </section>
        <PersonalArchive />
        <div id="reel" className="recovered-reel"><Reel /></div>
        <Contact />
      </main>
      <Footer />
    </CinematicStory>
  );
}
