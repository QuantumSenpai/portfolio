import { Suspense } from "react";
import type { Metadata } from "next";
import { getGithubActivity } from "@/lib/github";
import { getPortfolio } from "@/lib/cms-public";
import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { Work } from "@/components/work";
import { AboutChapter, EditorialSections } from "@/components/editorial";
import { GitHubActivity } from "@/components/github-activity";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { Reel } from "@/components/reel";
import { Gallery } from "@/components/gallery";
import { CurrentRepository, GithubChapter } from "@/components/portfolio-chapters";
import { canonical, profileJsonLd, siteJsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: canonical("/") } };
// Portfolio data is cached by tag. Render fresh HTML so the gallery follows publishing immediately.
export const revalidate = 0;

async function Activity() {
  const activity = await getGithubActivity();
  return activity ? <GitHubActivity activity={activity} /> : <p className="github-fallback">Contribution data is currently unavailable. You can still view the calendar on GitHub.</p>;
}

export default async function Home() {
  const { projects, gallery } = await getPortfolio();
  return (
    <>
      <Nav home />
      <PortfolioMotion>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileJsonLd }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd }} />
        <Hero />
        <Work projects={projects} />
        <AboutChapter projects={projects} />
        <EditorialSections />
        <GithubChapter>
          <Suspense fallback={null}><CurrentRepository /></Suspense>
          <Suspense fallback={<p className="github-fallback" role="status">Loading contribution data…</p>}><Activity /></Suspense>
        </GithubChapter>
        <Gallery entries={gallery} />
        <div className="gallery-reel" id="reel" tabIndex={-1}><Reel /></div>
        <Contact />
      </PortfolioMotion>
      <Footer home />
    </>
  );
}
