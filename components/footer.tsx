import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Signature } from "./monogram";
import { KisuWordmark } from "./kisu-mark";
import { email, socials } from "@/lib/data";

export function Footer({ home = false }: { home?: boolean }) {
  if (home) return (
    <footer className="home-footer">
      <div className="shell">
        <div className="footer-plate">
          <div className="footer-meta">
            <div>
              <h2>Contact</h2>
              <a className="footer-email" href={`mailto:${email}`}>{email} <ArrowUpRight aria-hidden="true" /></a>
            </div>
            <div className="footer-links">
              <nav aria-label="Footer">
                {socials.map(({ label, url }) => <a key={url} href={url}>{label} <ArrowUpRight aria-hidden="true" /></a>)}
                <Link prefetch={false} href="/privacy">Privacy</Link>
              </nav>
              <p>© {new Date().getFullYear()} Krishnendu Adak</p>
            </div>
          </div>
          <a href="#top" aria-label="Kisu, back to top" className="closing-link">
            <KisuWordmark className="closing-wordmark" />
          </a>
        </div>
      </div>
    </footer>
  );
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <div className="footer-signoff">
          <Link prefetch={false} className="identity" href="/#top" aria-label="Krishnendu Adak, back to top"><Signature /></Link>
          <p>© {new Date().getFullYear()} Krishnendu Adak</p>
        </div>
        <nav aria-label="Footer">
          <Link prefetch={false} href="/#work">Work</Link>
          <Link prefetch={false} href="/#reel">Reel</Link>
          <Link prefetch={false} href="/#memories">Memories</Link>
          <Link prefetch={false} href="/#github">Activity</Link>
          <Link prefetch={false} href="/privacy">Privacy</Link>
          {socials.map(({ label, url }) => <a key={url} href={url}>{label} <ArrowUpRight /></a>)}
        </nav>
      </div>
    </footer>
  );
}
