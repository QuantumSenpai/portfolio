import { aboutSection, socials } from "./data";

export const origin = "https://www.getkisu.tech";
export const canonical = (path: string) => new URL(path, origin).href;
export const siteName = "Krishnendu Adak";
export const homeTitle = "Krishnendu Adak | Full-Stack Developer & Video Editor";
export const homeDescription = "Explore Krishnendu Adak’s web applications, machine learning projects, YouTube edits and motion design work from West Bengal, India.";
export const ogSize = { width: 1200, height: 630 };

export const profileJsonLd = JSON.stringify({
  "@context": "https://schema.org", "@type": "ProfilePage",
  name: homeTitle, url: canonical("/"), description: homeDescription,
  isPartOf: { "@id": canonical("/#website") },
  mainEntity: {
    "@type": "Person", "@id": canonical("/#person"), name: siteName, alternateName: ["Kisu", "Kisu Dev", "Kyzenn"],
    description: homeDescription,
    jobTitle: ["Full-Stack Developer", "Video Editor"],
    homeLocation: { "@type": "Place", name: "West Bengal, India" },
    affiliation: { "@type": "CollegeOrUniversity", name: "Adamas University", url: "https://adamasuniversity.ac.in/" },
    knowsAbout: ["Full-stack web development", "React", "Next.js", "TypeScript", "Machine learning", "Video editing", "Motion graphics"],
    url: canonical("/"), image: canonical(aboutSection.portrait.src), sameAs: socials.map(social => social.url),
  },
}).replace(/</g, "\\u003c");

export const siteJsonLd = JSON.stringify({
  "@context": "https://schema.org", "@type": "WebSite", "@id": canonical("/#website"),
  name: siteName, alternateName: ["Kisu Dev", "Kisu"], url: canonical("/"),
  publisher: { "@id": canonical("/#person") },
}).replace(/</g, "\\u003c");
