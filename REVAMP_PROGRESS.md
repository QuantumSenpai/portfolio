# Portfolio revamp

## Current phase

Phase 01 complete locally. Phase 02 has not started. This change has not been deployed.

## Design decisions

- Use Cinematic Precision as the default dark design, with a full-bleed original portal still and a mobile-specific crop. The existing light-theme preference remains available in the footer.
- Self-host Space Grotesk, Geist, and Geist Mono. Keep controls and dividers understated and use Lucide for the primary interface.
- Lead with Kamui Cloud and Orbit using labeled conceptual media based on their source checkouts. Follow with a genuine FraudLens dashboard screenshot. Preserve the other featured projects and repository links in the work archive.
- Use a print-friendly résumé built from portfolio records because the repo has no résumé PDF.

## Files changed

- `app/` — home composition, shared styles, SEO metadata, sitemap, privacy anchor, résumé and project routes.
- `components/` — navigation, hero and scene slot, work exhibition, editorial sections, contact and footer.
- `lib/data.ts`, `lib/case-studies.ts` — verified project records, status labels and engineering write-ups.
- `public/portal.webp`, `public/work/` — original poster and project media.
- `package.json`, `package-lock.json`, `docs/HOW-TO-EDIT.md` — font and icon dependencies and content maintenance notes.

## Completed

- All page sections, project detail routes, keyboard-accessible mobile navigation, and a motion-free hero fallback.
- Kept GitHub activity and fallback, reel playback entry points, contact form and API, privacy route, and theme preference. No change to the contact API or delivery configuration.
- Reviewed production desktop and mobile screenshots and adjusted mobile portal framing. Supported width checks covered 1920, 1440, 1280, 1024, 834, 768, 430, 390, 375 and 320px.

## Test results

- `npm run lint`, `npm run build`, and `git diff --check` passed. The build included type checking. The repo has no test script.
- Production Chromium passed overflow and responsive navigation checks at all ten widths, keyboard dismissal and focus transfer, project routes and unknown-slug 404, résumé and privacy routes, legacy GitHub and reel anchors, archive expansion, theme persistence, and contact success and cooldown with an intercepted request. No browser page errors.
- Local screenshots are in `/private/tmp/portfolio-phase01/`. Browser QA did not send an email or test upstream Formspree delivery.

## Pending and blockers

- No Phase 01 implementation blocker. Deployment remains outside this local change.
- The reference MP4 was treated as visual reference only. No redistribution rights were established.

## Exact next step

When Phase 02 is authorized, integrate the effect as a child of `HeroScene` in `components/hero.tsx`. Keep the poster underneath, preserve the existing text fades, and verify the reduced-motion and mobile paths before changing the fallback.
