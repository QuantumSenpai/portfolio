import { getPortfolio } from "@/lib/cms-public";
import { canonical, homeDescription } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const { projects } = await getPortfolio();
  const text = (value: string) => value.replace(/[\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim();
  const output = [
    "# Krishnendu Adak",
    "",
    `> ${homeDescription}`,
    "",
    "## Portfolio",
    `- [Selected projects](${canonical("/#work")}): Software projects and case studies.`,
    `- [Gallery](${canonical("/#gallery")}): Motion work, interface studies, and event photographs.`,
    `- [Résumé](${canonical("/resume")}): Education, technical experience, and creative work.`,
    `- [GitHub activity](${canonical("/#github")}): Contributions and selected repositories.`,
    "",
    "## Case studies",
    ...projects.filter(project => project.featured).map(project =>
      `- [${text(project.title)}](${canonical(`/work/${project.slug}`)}): ${text(project.description).slice(0, 230)}`),
    "",
  ];
  return new Response(output.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
