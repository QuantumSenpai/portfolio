// Profile README for listed skills and exploration. Project documentation and
// implementation establish usage, rather than a dependency alone.
export const marqueeTools = [
  ["Python", "python"], ["JavaScript", "javascript"], ["TypeScript", "typescript"],
  ["C", "c"], ["C++", "cplusplus"], ["Java", "java"],
  ["React", "react"], ["Next.js", "nextdotjs"], ["Node.js", "nodedotjs"], ["Expo", "expo"], ["Bun", "bun"],
  ["Docker", "docker"], ["PostgreSQL", "postgresql"], ["SQLite", "sqlite"], ["Supabase", "supabase"],
  ["Git", "git"], ["Linux", "linux"], ["Rust", "rust"], ["Go", "go"], ["FastAPI", "fastapi"],
] as const;

export const technologyGroups = [
  {
    label: "Languages",
    tools: [
      ["Python", "python.svg"], ["JavaScript", "javascript.svg"], ["TypeScript", "typescript.svg"],
      ["C", "c.svg"], ["C++", "cplusplus.svg"], ["Java", "java.svg"], ["Rust", "rust.svg"], ["Go language", "go.svg"],
    ],
  },
  {
    label: "Web & mobile",
    tools: [
      ["HTML", "html5.svg"], ["CSS", "css3.svg"], ["Tailwind CSS", "tailwindcss.svg"],
      ["React", "react.svg"], ["React Native", "react.svg"], ["Next.js", "nextdotjs.svg"],
      ["Node.js", "nodedotjs.svg"], ["Expo", "expo.svg"], ["Bun", "bun.svg"], ["Fastify", "fastify.svg"],
      ["FastAPI", "fastapi.svg"], ["Manifest V3", "chrome.svg"], ["Three.js", "threejs.svg"],
    ],
  },
  {
    label: "Databases & services",
    tools: [
      ["PostgreSQL", "postgresql.svg"], ["SQLite", "sqlite.svg"], ["Supabase", "supabase.svg"],
      ["MySQL", "mysql.svg"], ["MongoDB", "mongodb.svg"], ["Firebase", "firebase.svg"], ["Cloudinary", "cloudinary.svg"],
    ],
  },
  {
    label: "Data & machine learning",
    tools: [
      ["Pandas", "pandas.svg"], ["NumPy", "numpy.svg"], ["Scikit-learn", "scikitlearn.svg"],
      ["Matplotlib", "matplotlib.svg"], ["Seaborn", "seaborn.webp"], ["OpenCV", "opencv.svg"],
      ["XGBoost", "xgboost.webp"], ["Google ML Kit", "mlkit.webp"], ["PyTorch", "pytorch.svg"],
      ["Gemini", "googlegemini.svg"], ["TensorFlow", "tensorflow.svg"],
      ["TextBlob", "text"], ["LLM tooling", "brain"],
    ],
  },
  {
    label: "Systems & developer tools",
    tools: [
      ["Docker", "docker.svg"], ["Git", "git.svg"], ["GitHub", "github.svg"], ["Linux", "linux.svg"],
      ["Kali Linux", "kalilinux.svg"], ["OpenTUI", "opentui.svg"], ["Uvicorn", "uvicorn.webp"],
      ["VS Code", "vscode.svg"], ["Postman", "postman.svg"], ["Vercel", "vercel.svg"],
      ["XAMPP", "xampp.svg"], ["DataGrip", "datagrip.svg"], ["Cloud systems", "cloud"],
    ],
  },
  {
    label: "Editing & design",
    tools: [
      ["After Effects", "aftereffects.svg"], ["Premiere Pro", "premierepro.svg"],
      ["Photoshop", "photoshop.svg"], ["Figma", "figma.svg"],
    ],
  },
] as const;

type Technology = (typeof technologyGroups)[number]["tools"][number][0];

export const technologyLinks: Record<Technology, string> = {
  Python: "https://docs.python.org/3/",
  JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  TypeScript: "https://www.typescriptlang.org/docs/",
  C: "https://en.cppreference.com/w/c.html",
  "C++": "https://en.cppreference.com/w/cpp.html",
  Java: "https://dev.java/",
  Rust: "https://www.rust-lang.org/learn",
  "Go language": "https://go.dev/doc/",
  HTML: "https://developer.mozilla.org/en-US/docs/Web/HTML",
  CSS: "https://developer.mozilla.org/en-US/docs/Web/CSS",
  "Tailwind CSS": "https://tailwindcss.com/docs",
  React: "https://react.dev/",
  "React Native": "https://reactnative.dev/",
  "Next.js": "https://nextjs.org/docs",
  "Node.js": "https://nodejs.org/docs/latest/api/",
  Expo: "https://docs.expo.dev/",
  Bun: "https://bun.com/docs",
  Fastify: "https://fastify.dev/docs/latest/",
  FastAPI: "https://fastapi.tiangolo.com/",
  "Manifest V3": "https://developer.chrome.com/docs/extensions/develop/migrate",
  "Three.js": "https://threejs.org/docs/",
  PostgreSQL: "https://www.postgresql.org/docs/",
  SQLite: "https://sqlite.org/docs.html",
  Supabase: "https://supabase.com/docs",
  MySQL: "https://dev.mysql.com/doc/",
  MongoDB: "https://www.mongodb.com/docs/",
  Firebase: "https://firebase.google.com/docs",
  Cloudinary: "https://cloudinary.com/documentation",
  Pandas: "https://pandas.pydata.org/docs/",
  NumPy: "https://numpy.org/doc/",
  "Scikit-learn": "https://scikit-learn.org/stable/",
  Matplotlib: "https://matplotlib.org/stable/",
  Seaborn: "https://seaborn.pydata.org/",
  OpenCV: "https://docs.opencv.org/",
  XGBoost: "https://xgboost.readthedocs.io/",
  "Google ML Kit": "https://developers.google.com/ml-kit",
  PyTorch: "https://docs.pytorch.org/",
  Gemini: "https://ai.google.dev/gemini-api/docs",
  TensorFlow: "https://www.tensorflow.org/learn",
  TextBlob: "https://textblob.readthedocs.io/",
  "LLM tooling": "https://huggingface.co/docs",
  Docker: "https://docs.docker.com/",
  Git: "https://git-scm.com/doc",
  GitHub: "https://docs.github.com/",
  Linux: "https://www.kernel.org/doc/html/latest/",
  "Kali Linux": "https://www.kali.org/docs/",
  OpenTUI: "https://github.com/anomalyco/opentui",
  Uvicorn: "https://uvicorn.dev/",
  "VS Code": "https://code.visualstudio.com/docs",
  Postman: "https://learning.postman.com/",
  Vercel: "https://vercel.com/docs",
  XAMPP: "https://www.apachefriends.org/",
  DataGrip: "https://www.jetbrains.com/help/datagrip/",
  "Cloud systems": "https://www.cloudflare.com/learning/cloud/what-is-the-cloud/",
  "After Effects": "https://helpx.adobe.com/after-effects/user-guide.html",
  "Premiere Pro": "https://helpx.adobe.com/premiere-pro/user-guide.html",
  Photoshop: "https://helpx.adobe.com/photoshop/user-guide.html",
  Figma: "https://help.figma.com/",
};
