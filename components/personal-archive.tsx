import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MediaViewer } from "./media-viewer";

export function PersonalArchive() {
  return (
    <div className="personal-archive">
      <section id="achievements" className="section archive-achievements" aria-labelledby="achievement-title">
        <div className="shell achievement-layout">
          <div>

            <h2 id="achievement-title" className="kinetic-heading" data-reveal>Achievements<span>.</span></h2>
            <article className="achievement-entry">
              <p className="tech">Hacktoberfest × AKI Hacks · 2026</p>
              <h3>Best Use of Gemma 4</h3>
              <p>Team NexByte earned the track award for Bodhini, an Android app that helps people reuse details from scanned documents.</p>
              <div className="actions"><Link prefetch={false} href="/work/bodhini" className="text-link">Bodhini <ArrowUpRight size={15}/></Link><a className="text-link" href="https://in.linkedin.com/in/aska-biswas-227464430">Team member on LinkedIn <ArrowUpRight size={15}/></a></div>
            </article>
          </div>

        </div>
      </section>
      <section id="certificates" className="shell section editorial-split document-exhibition" aria-labelledby="certificates-title">
        <div><p className="eyebrow">Certificates</p><h2 id="certificates-title" className="kinetic-heading" data-reveal>Learning, <em>documented.</em></h2><h3>Viksit Bharat Young Leaders Dialogue 2027</h3><p>Online quiz participation · Ministry of Youth Affairs &amp; Sports / MY Bharat</p><p className="tech">17 September 2026</p></div>
        <MediaViewer src="/journey/vbyld-participation.webp" width={1400} height={1113}
          alt="Viksit Bharat Young Leaders Dialogue certificate of participation"
          caption="MY Bharat online quiz certificate issued to Krishnendu Adak."/>
      </section>
    </div>
  );
}
