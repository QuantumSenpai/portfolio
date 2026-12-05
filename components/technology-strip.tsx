import { marqueeTools } from "@/lib/technology";

export function TechnologyStrip() {
  const marks = marqueeTools.map(([name, asset]) => (
    <li key={asset}>
      <span className="technology-logo" aria-hidden="true" style={{ maskImage: `url(/technology/${asset}.svg)` }} />
      <span>{name}</span>
    </li>
  ));

  return (
    <div className="tech-display shell">
      <div className="tech-tools">
        <a className="tech-track" href="#expertise" aria-label="Explore the technology stack">
          <ul className="tech-tools-list">{marks}</ul>
        </a>
      </div>
    </div>
  );
}
