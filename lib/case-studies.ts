import { experiences } from "./data";

export const caseStudies: Record<string, Record<string, string>> = {
  "kamui-cloud": {
    Architecture: "A coordinator registers nodes and schedules work. A Rust agent runs on each node, Go services provide the cloud primitives, and the CLI and web console communicate through the API.",
    "Engineering decisions": "The project targets local networks and hardware teams already own. Separate services give storage, job execution, training, and serving distinct responsibilities.",
    Implementation: "The repository includes the coordinator, node agent, CLI, web console, and separate Store, Run, Train, and Infer service directories.",
    "Challenges and limitations": "Laptops may leave the cluster at any time. The documented target is a lab-scale cluster. The project is in early development and its interfaces can change.",
    Outcomes: "The source, service documentation, and local setup instructions are published in the project repository.",
  },
  orbit: {
    Architecture: "The Next.js workspace uses server-verified password access. Workspace edits persist in the current browser using localStorage.",
    "Engineering decisions": "The welcome sequence uses a static globe asset, with the interactive Three.js globe initialized separately. The résumé studio pairs LaTeX source with a printable HTML preview.",
    Implementation: "The workspace includes Today, Projects, Inbox, Ideas, Library, Opportunities, CV Studio, and Settings. CV Studio supports LaTeX download and browser PDF export.",
    "Challenges and limitations": "Demo data seeds the workspace. External integrations and AI agents are demos or planned. Local edits stay in the current browser.",
    Outcomes: "A password-gated preview is hosted on Vercel, and the source is available on GitHub.",
  },
  fraudlens: {
    Architecture: "FastAPI combines merchant-scoped device signals, configurable rules and XGBoost scoring. Supabase PostgreSQL stores decisions and review records.",
    "Engineering decisions": "ALLOW can initiate Razorpay test Checkout. REVIEW waits for a reviewer, and BLOCK stops before Checkout.",
    Implementation: "The reviewer dashboard tracks pending decisions and supports live updates through server-sent events. A separate merchant flow exercises the gateway.",
    "Challenges and limitations": "The gateway and Razorpay integration are for controlled test-mode demonstrations.",
    Outcomes: "The hosted demo and repository document the decision and review workflow.",
  },
  bodhini: {
    Architecture: "The Expo and React Native Android app runs text recognition through Google ML Kit. The wallet uses local SQLite storage.",
    "Engineering decisions": "OCR and Aadhaar validation run on-device. Users verify the extracted fields before saving, and Aadhaar numbers are masked in summaries.",
    Implementation: "The workflow connects camera or gallery input to extraction, review, local storage and a field-copy list for form filling.",
    "Challenges and limitations": "Additional document extractors were tested with synthetic samples. Optional AI processing is separate from device OCR.",
    Outcomes: "Team NexByte received the Best Use of Gemma 4 track award at AKI HACKS × Hacktoberfest 2026, as announced by CalTech Circle.",
  },
  ocquota: {
    Architecture: "A Bun-based CLI and OpenTUI companion read local usage and expose provider allowance when available, with OpenCode and Codex integrations.",
    "Engineering decisions": "The interface gives account allowance and recorded local usage separate labels. It keeps ambient scenes in a dedicated strip and exposes pause and speed controls.",
    Implementation: "The package provides theme previews, live watch views and hooks for installing OpenCode and Codex themes.",
    "Challenges and limitations": "Provider-reported allowances depend on the current provider and available data. Local counts are separately sourced.",
    Outcomes: "The project distributes through npm and tagged GitHub releases, including a Windows x64 archive.",
  },
  pagesift: {
    Architecture: "A Manifest V3 extension provides the browser overlay. An optional Fastify service supports separately configured backend functionality.",
    "Engineering decisions": "Core inspection and extraction tools run locally and can be used without an account. AI integrations are optional and support user-supplied credentials.",
    Implementation: "The repository documents a reproducible build and validation for the unpacked browser extension and ZIP package.",
    "Challenges and limitations": "The publicly checked release endpoint did not resolve at verification time. Installation is linked to the documented source build.",
    Outcomes: "The repository contains the extension code, source-build workflow and product screenshots.",
  },
  origintrace: {
    Architecture: "A Python demo API uploads a source image and returns Cloudinary variants. A comparison endpoint can use Gemini Flash for a plain-language explanation.",
    "Engineering decisions": "Crop, resize and compression provide controlled transformations. A template can serve comparisons when the live provider is unavailable.",
    Implementation: "The shortlisting prototype handles image variants and side-by-side comparisons. The exhibition preview uses sample imagery.",
    "Challenges and limitations": "Deterministic similarity, prior-copy checks, blockchain timestamps, code comparisons and evidence review are planned.",
    Outcomes: "The demo workflow and API contract are documented in the public repository.",
  },
  "alzheimers-mri-classifier": {
    Architecture: "A PyTorch ResNet50 model serves four-stage MRI classification through FastAPI. PostgreSQL stores records, and ReportLab generates structured PDFs.",
    "Engineering decisions": experiences[0].bullets[1],
    Implementation: experiences[0].bullets[3],
    "Challenges and limitations": "The internship delivered a decision-support prototype. Clinical validation details are unavailable.",
    Outcomes: experiences[0].bullets[4],
  },
};
