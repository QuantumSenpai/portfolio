import { canonical, homeDescription } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const output = [
    "# Krishnendu Adak",
    "",
    `> ${homeDescription}`,
    "",
    "Krishnendu publishes as Kisu Dev and Kyzenn. He works with React, Next.js and TypeScript and edits YouTube videos and short-form reels.",
    "",
    "## Portfolio",
    `- [Selected projects](${canonical("/#work")}): Software projects.`,
    `- [Experience](${canonical("/#experience")}): Research at NIT Durgapur and video work for Investor Insights, Ramkrishna and Friends of Figma Kolkata.`,
    `- [Reel](${canonical("/#reel")}): Video editing and motion graphics.`,
    `- [Contact](${canonical("/#contact")}): Project enquiries and direct email.`,
    `- [Gallery](${canonical("/#gallery")}): Motion work, interface studies, and event photographs.`,
    `- [Résumé](${canonical("/resume")}): Education, technical experience, and creative work.`,
    `- [GitHub activity](${canonical("/#github")}): Contributions and selected repositories.`,
    "",
  ];
  return new Response(output.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
