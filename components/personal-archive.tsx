import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MediaViewer } from "./media-viewer";

export function PersonalArchive() {
  return (
    <div className="personal-archive">
      <section id="achievements" className="section archive-achievements" aria-labelledby="achievement-title">
        <div className="shell achievement-layout">
          <div>
            <p className="eyebrow">Achievements</p>
            <h2 id="achievement-title">A milestone worth keeping.</h2>
            <article className="achievement-entry">
              <p className="tech">Hacktoberfest × AKI Hacks · 2026</p>
              <h3>Best Use of Gemma 4</h3>
              <p>Team NexByte earned the track award for Bodhini, an Android app that helps people reuse details from scanned documents.</p>
              <div className="actions"><Link href="/work/bodhini" className="text-link">Bodhini <ArrowUpRight size={15}/></Link><a className="text-link" href="https://in.linkedin.com/in/aska-biswas-227464430">Award announcement <ArrowUpRight size={15}/></a></div>
            </article>
          </div>
          <figure className="award-print">
            <Image src="/journey/nexbyte-award.webp" alt="Team NexByte accepting its award at Hacktoberfest × AKI Hacks" width={1220} height={806} sizes="(max-width:760px) 88vw, 40vw" />
            <figcaption className="tech">Team NexByte · Kolkata</figcaption>
          </figure>
        </div>
      </section>
      <section id="certificates" className="shell section editorial-split document-exhibition" aria-labelledby="certificates-title">
        <div><p className="eyebrow">Certificates</p><h2 id="certificates-title">Learning, documented.</h2><h3>Viksit Bharat Young Leaders Dialogue 2027</h3><p>Online quiz participation · Ministry of Youth Affairs &amp; Sports / MY Bharat</p><p className="tech">17 September 2026</p></div>
        <MediaViewer src="/journey/vbyld-participation.webp" width={1400} height={1113}
          alt="Viksit Bharat Young Leaders Dialogue certificate of participation"
          caption="MY Bharat online quiz certificate issued to Krishnendu Adak."/>
      </section>
      <section id="memories" className="shell section memory-exhibition" aria-labelledby="memories-title">
        <div className="section-head"><div><p className="eyebrow">Memories</p><h2 id="memories-title">The people behind the build.</h2></div><p className="tech">Kolkata · 2026</p></div>
        <div className="memory-photos">
          <MediaViewer src="/journey/nexbyte-team.webp" width={1360} height={741} alt="Three Team NexByte members with the Hacktoberfest trophy" caption="Team NexByte after Hacktoberfest × AKI Hacks."/>
          <MediaViewer src="/journey/nexbyte-award.webp" width={1220} height={806} alt="Team NexByte receiving the Hacktoberfest trophy" caption="On stage with the team in Kolkata."/>
        </div>
      </section>
    </div>
  );
}
