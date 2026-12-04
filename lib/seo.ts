import { aboutSection, socials } from "./data";

export const origin = "https://www.getkisu.tech";
export const canonical = (path: string) => new URL(path, origin).href;
export const siteName = "Krishnendu Adak";
export const homeTitle = "Krishnendu Adak · Software & Motion";
export const homeDescription = "Software projects, research, and motion work by Krishnendu Adak, also known as Kisu.";
export const ogSize = { width: 1200, height: 630 };

export const profileJsonLd = JSON.stringify({
  "@context": "https://schema.org", "@type": "ProfilePage",
  name: homeTitle, url: canonical("/"), description: homeDescription,
  mainEntity: {
    "@type": "Person", "@id": canonical("/#person"), name: siteName, alternateName: ["Kisu", "Kyzenn"],
    description: homeDescription,
    jobTitle: "Full-Stack Developer",
    affiliation: { "@type": "CollegeOrUniversity", name: "Adamas University", url: "https://adamasuniversity.ac.in/" },
    knowsAbout: ["Full-stack web development", "Machine learning", "Video editing"],
    url: canonical("/"), image: canonical(aboutSection.portrait.src), sameAs: socials.map(social => social.url),
  },
}).replace(/</g, "\\u003c");
