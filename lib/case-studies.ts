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
    Architecture: "A FastAPI backend scores transactions with a hybrid XGBoost and rules-based approach.",
    "Engineering decisions": "SHAP explanations expose the drivers behind a model score. A transaction simulator provides inputs for demonstrating scoring behavior.",
    Implementation: "The project combines Python scoring, rule evaluation, and a frontend that displays transaction results.",
    "Challenges and limitations": "The simulator demonstrates the scoring workflow. The portfolio has no verified production operating metrics for this project.",
    Outcomes: "The hosted demo and repository document the scoring and explanation workflow.",
  },
  "alzheimers-mri-classifier": {
    Architecture: "A PyTorch ResNet50 model serves four-stage MRI classification through FastAPI. PostgreSQL stores records, and ReportLab generates structured PDFs.",
    "Engineering decisions": experiences[0].bullets[1],
    Implementation: experiences[0].bullets[3],
    "Challenges and limitations": "The internship delivered a decision-support prototype. Clinical validation details are unavailable.",
    Outcomes: experiences[0].bullets[4],
  },
};
