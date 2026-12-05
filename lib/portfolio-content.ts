import { exhibitionOrder, projects, type Project } from "./data";

export type MediaAsset = { src: string; alt: string; caption: string; width: number; height: number; objectId?: string };

export const galleryCategories = {
  hackathons: "Hackathons",
  certificates: "Certificates",
  achievements: "Achievements",
  other: "Other",
} as const;

export type GalleryCategory = keyof typeof galleryCategories;

export function isGalleryCategory(value: string): value is GalleryCategory {
  return Object.hasOwn(galleryCategories, value);
}

export function galleryCategory(slug: string, document: ContentDocument): GalleryCategory {
  if (document.category) return document.category;
  if (slug === "nexbyte-team") return "hackathons";
  if (slug === "nexbyte-award") return "achievements";
  return "other";
}

export type ContentDocument = {
  title: string;
  description: string;
  images: MediaAsset[];
  cover: string;
  sourceUrl: string;
  liveUrl: string;
  selected: boolean;
  caseStudy: boolean;
  category?: GalleryCategory;
  credentialUrl?: string;
};

export type EntryKind = "project" | "gallery";
export type PublishedEntry = { kind: EntryKind; slug: string; position: number; document: ContentDocument };
export type PortfolioProject = Project & { selected: boolean; cover?: MediaAsset; media: MediaAsset[] };

const covers: Record<string, string> = {
  "kamui-cloud": "A workstation coordinating three connected computing nodes",
  fraudlens: "A transaction slip singled out for review",
  bodhini: "A scanned document resolving into separate fields",
  ocquota: "Layered terminal instruments with a blue status light",
  pagesift: "Translucent page layers with one field pulled out for inspection",
  orbit: "A globe surrounded by an orbital ring and workspace cards",
  origintrace: "Two photographic prints side by side for comparison",
};

const gallery = [
  { slug: "nexbyte-team", title: "Team NexByte", src: "/journey/nexbyte-team.webp", width: 1360, height: 741, alt: "Team NexByte with the Hacktoberfest trophy", caption: "Team NexByte after Hacktoberfest × AKI Hacks in Kolkata." },
  { slug: "nexbyte-award", title: "On stage in Kolkata", src: "/journey/nexbyte-award.webp", width: 1220, height: 806, alt: "Team NexByte receiving the trophy on stage", caption: "Best Use of Gemma 4 at Hacktoberfest × AKI Hacks." },
  { slug: "orbit-study", title: "Orbit, interface study", src: "/work/orbit.webp", width: 1280, height: 840, alt: "Orbit’s Today view with the Earth centerpiece and demo priorities", caption: "The globe and Today view from the Orbit workspace." },
  { slug: "origintrace-study", title: "OriginTrace, landscape study", src: "/work/origintrace.webp", width: 1280, height: 720, alt: "An illustrated night landscape with a lighthouse and a large moon", caption: "A landscape used in the OriginTrace image comparison demo." },
  { slug: "certificates", title: "Viksit Bharat Young Leaders Dialogue", src: "/journey/vbyld-participation.webp", width: 1400, height: 1113, alt: "Viksit Bharat Young Leaders Dialogue certificate of participation", caption: "MY Bharat online quiz participation · 17 September 2026.", category: "certificates" as const },
];

const order = [...exhibitionOrder, ...projects.map(p => p.slug).filter(slug => !(exhibitionOrder as readonly string[]).includes(slug))];

export const portfolioSeed: PublishedEntry[] = [
  ...order.map((slug, position): PublishedEntry => {
    const project = projects.find(item => item.slug === slug)!;
    const illustration = covers[slug];
    const images: MediaAsset[] = [];
    if (illustration) images.push({ src: `/covers/${slug}.webp`, alt: illustration, caption: "", width: 840, height: 525 });
    if (project.image) images.push({ src: project.image, alt: project.imageAlt ?? project.title, caption: "Product screenshot", width: 1280, height: 840 });
    return { kind: "project", slug, position, document: {
      title: project.title, description: project.description, images, cover: images[0]?.src ?? "", sourceUrl: project.repoUrl ?? "",
      liveUrl: project.liveUrl ?? "", selected: Boolean(illustration), caseStudy: project.featured,
    }};
  }),
  ...gallery.map(({ slug, title, caption, category, ...image }, position): PublishedEntry => ({
    kind: "gallery", slug, position,
    document: { title, description: caption, images: [{ ...image, caption }], cover: image.src, sourceUrl: "", liveUrl: "", selected: false, caseStudy: false, category },
  })),
];

export function entryCover(doc: ContentDocument) {
  return doc.images.find(image => image.src === doc.cover) ?? doc.images[0];
}

export function asProject({ slug, document: doc }: PublishedEntry): PortfolioProject {
  const existing = projects.find(project => project.slug === slug);
  return {
    year: "", role: "Project", tags: [], ...existing,
    slug, title: doc.title, description: doc.description, featured: doc.caseStudy, selected: doc.selected,
    liveUrl: doc.liveUrl || undefined, repoUrl: doc.sourceUrl || undefined, cover: entryCover(doc), media: doc.images,
  };
}
