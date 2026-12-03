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
import { Footer } from "@/components/footer";

async function Activity() {
  const activity = await getGithubActivity();
  return activity ? <GitHubActivity activity={activity} /> : (
    <p>Contribution data is currently unavailable. <a className="text-link" href={githubSection.profileUrl}>View on GitHub</a></p>
  );
}

export default function Home() {
  return (
    <>
      <Nav home />
      <main id="main" tabIndex={-1}>
        <CinematicStory>
          <Hero />
          <Work />
          <EditorialSections />
          <RecoveredWork />
          <div className="shell extras">
            <details name="portfolio-extras"><summary>GitHub activity</summary><div id="github"><Suspense fallback={<p>Loading contribution data…</p>}><Activity /></Suspense></div></details>

          </div>
          <div id="reel" className="recovered-reel"><Reel /></div>
          <Contact />
        </CinematicStory>
      </main>
      <Footer />
    </>
  );
}
