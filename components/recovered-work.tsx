import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { experiences } from "@/lib/data";

export function RecoveredWork() {
  const research = experiences.find(({ id }) => id === "nit-durgapur");
  if (!research) return null;
  return (
    <section id="research" className="shell recovered-research" aria-labelledby="research-title">
      <div className="editorial-split">
        <div><p className="eyebrow">Research</p><h2 id="research-title">From scan to report.</h2></div>
        <div>
          <p>{research.summary}</p>
          <Link className="text-link" href="/work/alzheimers-mri-classifier">Research case study <ArrowRight /></Link>
        </div>
      </div>
    </section>
  );
}
