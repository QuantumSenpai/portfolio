import { exhibitionOrder } from "./data";

export type FolderSlug = typeof exhibitionOrder[number];

export const folders: Record<FolderSlug, { stock: string; edge: string; letter: string; diagram: string; caption: string }> = {
  "kamui-cloud": { stock: "#c0d0b7", edge: "#879c81", letter: "KC", diagram: "Task scheduling", caption: "A coordinator routes a task to a worker and receives the result. The private cloud is in early development." },
  fraudlens: { stock: "#e8b7a2", edge: "#b68673", letter: "FL", diagram: "Risk decision flow", caption: "Rules and model scoring feed three decision paths. In this example, the payment is sent for review." },
  bodhini: { stock: "#d7ddb1", edge: "#a5ad80", letter: "BD", diagram: "On-device document recognition", caption: "The phone reads the document, then extracted fields can be checked before reuse." },
  ocquota: { stock: "#d1c1df", edge: "#9b89af", letter: "OQ", diagram: "Terminal allowance and usage", caption: "Provider allowance and recorded local usage are shown separately. Values in this diagram are illustrative." },
  pagesift: { stock: "#b7d5cc", edge: "#82a8a0", letter: "PS", diagram: "Webpage content extraction", caption: "A browser tool selects page content and gathers useful fields into a structured output." },
  orbit: { stock: "#bfcfee", edge: "#879bbd", letter: "OB", diagram: "Browser-local workspace", caption: "A captured idea can become a project in the local workspace. AI integrations remain demos or planned." },
  origintrace: { stock: "#e7d5a3", edge: "#ad995e", letter: "OT", diagram: "Original and edited image comparison", caption: "The shortlisting demo compares an original with an edited image and returns a plain-language explanation." },
};

export function isFolderSlug(slug: string): slug is FolderSlug {
  return Object.hasOwn(folders, slug);
}
