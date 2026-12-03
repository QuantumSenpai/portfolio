# A little world of things I build

## Checkpoint A · Art direction and recovery

- Started with a clean working tree at `f431c32`. The complete previous portfolio, source art, screenshots manifest and dated verification record are recoverable from local branch `archive/through-the-threshold`. No repository `AGENTS.md` was present.
- Reviewed current and historical portfolio media at `f431c32`, `4197cf0`, `eb4748b` and `345d7dd`. Preserved the original portrait, project and repository images, FraudLens WebM, Outline Studio MP4, YouTube reel entries, award and team photographs, and certificate. The earlier research, project case-study slugs, résumé, privacy and contact endpoint remain available.
- Inspected the four original MP4 files in Downloads. [Reference analysis](docs/REFERENCE-ANALYSIS.md) records the frame extraction and the visual details used in the new composition.
- Established a warm paper palette with a sage accent, self-hosted Instrument Sans, Geist and Geist Mono, hand-authored SVG name and icons, and a generated original landscape postcard. The weather vane comes from a separate SVG layer. Removed the retired environment modules, generated GLBs, Blender studies, texture maps, WebGL dependencies and unused Lenis provider after replacing their consumers. The archive branch retains those files.

## Checkpoint B · Project collection

- Seven folders use staggered labels, separate front and rear cover layers, a rising paper sheet, keyboard selection, and a vertical accordion at small widths. Each has a distinct independently animated line diagram and a separate project-media sheet. Diagrams sit beside real media on the seven matching case studies.
- Rechecked the profile, seven featured READMEs and the Outline Studio README with GitHub MCP. The Kamui Go and Rust manifests, Bodhini manifest and OCQuota package metadata were also fetched. GitHub reported OCQuota `v0.4.0` as its latest release and returned 404 for PageSift’s public latest-release endpoint. PageSift’s folder links to its source-build instructions. Verified availability labels distinguish early development, controlled demos, prototypes and released projects.
- The marquee uses verified profile and project technologies. The contribution calendar uses server-side GitHub GraphQL data with a six-hour cache and an accessible unavailable state. Each day retains its exact date and count.

## Checkpoint C · Personal content and review

- Recovered the real profile portrait in About. Achievement, participation certificate, and memories retain their separate sections and original evidence. Refined the original reel into wide edits and a vertical shorts rail. A quieter postcard crop closes the page beside the existing contact actions and form.
- The motion preference persists locally and follows system reduced motion. Intersection observers stop the weather vane, drawings, marquee and media when they leave their active area or the document is hidden. Project videos are muted previews with user controls. Creative embeds open on request, one at a time.
- The browser comparison favored Instrument Sans for the headline’s shape. The final composition uses a slightly lighter weight and more open tracking. [Source assets and provenance](docs/STUDIO-ASSETS.md).

## Verification

- `npm run lint`, `npm run build`, `./node_modules/.bin/tsc --noEmit` and `git diff --check` passed. Next reported 22 generated pages and 137 kB of first-load JavaScript for the home route. No npm test script is defined.
- Production Chromium passed overflow checks at 320, 375, 390, 430, 768, 834, 1024, 1280, 1440 and 1920 px. The browser checked all seven folder and case-study routes, arrow-key and touch navigation, collapse, walkthrough playback, archived video pausing, reel player switching, photo and certificate focus restoration, keyboard access to contribution dates, theme switching, the motion preference, system reduced motion, and the résumé, privacy and Open Graph routes.
- Axe ran 33 applicable checks with zero reported violations in the tested desktop light, desktop dark and mobile states. The browser detected zero WebGL context requests and no legacy scene asset requests. The GitHub calendar rendered 619 actual contributions for its displayed period, with an update date of 3 December 2026.
- In local headless Chromium on Apple M5, p95 browser frame intervals were 16.7 ms over 10 seconds of desktop ambient motion, 16.7 ms during repeated folder changes, and 16.8 ms during the FraudLens video and the emulated 390 × 844 mobile opening. No measured interval exceeded 25 ms. The desktop 1440 × 920 and mobile runs recorded LCP at 116 ms and 84 ms respectively, with CLS at 0 in both. These are local lab snapshots. Raw results are in `/private/tmp/little-world/lab.json`.
- Screenshots of the hero, folders, journal sections and closing print are in `/private/tmp/little-world/`. The 8.25-second `folder-walkthrough.mp4` was assembled from 198 actual Chromium frames covering seven diagrams and the FraudLens walkthrough. The local production preview is `http://127.0.0.1:4222/`.

## Remaining verification

Contact submission and embedded YouTube playback were verified through local browser interception. Live email delivery, YouTube playback across browsers, physical mobile devices and field performance remain unmeasured. Domain and deployment configuration are intact.
