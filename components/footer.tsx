import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Monogram, Signature } from "./monogram";
import { ThemeToggle } from "./theme-toggle";
import { socials } from "@/lib/data";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <Link className="identity" href="/#top"><Monogram /> <span>© {new Date().getFullYear()} Krishnendu Adak</span></Link>
        <Signature />
        <nav aria-label="Footer">
          <Link href="/#work">Work</Link>
          <Link href="/#reel">Reel</Link>
          <Link href="/#memories">Memories</Link>
          <Link href="/#github">Activity</Link>
          <Link href="/privacy">Privacy</Link>
          <ThemeToggle />
          {socials.map(({ label, url }) => <a key={url} href={url}>{label} <ArrowUpRight /></a>)}
        </nav>
      </div>
    </footer>
  );
}
