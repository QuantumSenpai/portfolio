// Profile README for listed skills and exploration. Project documentation and
// implementation establish usage, rather than a dependency alone.
export const marqueeTools = [
  ["TypeScript", "typescript"], ["React", "react"], ["Next.js", "nextdotjs"],
  ["Python", "python"], ["FastAPI", "fastapi"], ["Rust", "rust"], ["Go", "go"],
  ["PostgreSQL", "postgresql"], ["Docker", "docker"], ["Expo", "expo"],
  ["Bun", "bun"], ["Three.js", "threedotjs"], ["GitHub", "github"],
  ["Vercel", "vercel"], ["Supabase", "supabase"],
] as const;

export const techIndex = [
  {
    name: "Used in projects",
    groups: [
      ["Systems & distribution", "Rust, Go, Docker, Bun, OpenTUI, Manifest V3"],
      ["Web & mobile", "TypeScript, React, Next.js, Three.js, React Native, Expo, Fastify"],
      ["Data & applied ML", "Python, FastAPI, PostgreSQL, Supabase, SQLite, XGBoost, Google ML Kit, PyTorch, Cloudinary, Gemini"],
    ],
  },
  {
    name: "Listed on GitHub",
    groups: [
      ["Languages & web", "C, C++, Java, Python, JavaScript, TypeScript, HTML, CSS, React, Next.js, Node.js, Tailwind CSS"],
      ["Data & services", "MySQL, PostgreSQL, MongoDB, SQLite, Firebase, Supabase"],
      ["Data science & vision", "Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, OpenCV, TextBlob, Uvicorn"],
      ["Developer tools", "Git, GitHub, Docker, Linux, VS Code, Postman, Vercel, XAMPP, DataGrip, Kali Linux"],
      ["Creative tools", "After Effects, Premiere Pro, Photoshop, Figma"],
    ],
  },
  {
    name: "Currently exploring",
    groups: [["Intelligent systems & infrastructure", "PyTorch, TensorFlow, LLM tooling, cloud systems"]],
  },
] as const;
