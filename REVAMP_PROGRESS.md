# Portfolio revamp

## Current phase

Phase 02 complete locally, building on Phase 01 commit `41e4738`. The site has not been deployed.

## Completed implementation

- Preserved the Phase 01 layout, poster, typography, case-study routing, résumé, theme preference, contact API, GitHub activity, reel and deployment configuration.
- Added a stacked seven-project exhibition with directional swaps, reflected light, mouse drag, touch swipe, keyboard and button navigation, numbered selection, direct case-study links and an expandable archive. Previous project fragment links select the corresponding panel.
- Added a continuous technology strip and complete technology index. The index distinguishes implementation evidence, profile-listed skills and areas being explored.
- Added a crop-aligned portal atmosphere with shared wind, localized dust, moving ground mist, reflection, damped pointer response and separate hero and marquee pause controls.

## Source verification

- GitHub MCP `list_repositories` returned 45 accessible repositories. `fetch_file` retrieved the [profile README](https://github.com/QuantumSenpai/QuantumSenpai/blob/main/README.md), the primary project READMEs and selected manifests. Sources included Kamui's `api/go.mod` and `agent/Cargo.toml`, FraudLens's backend requirements, and Bodhini, OCQuota and Orbit package manifests. `get_repo` confirmed PageSift metadata.
- Featured order is [Kamui Cloud](https://github.com/nimbuslabs-dev/kamui-cloud), [FraudLens](https://github.com/QuantumSenpai/fraudlens), [Bodhini](https://github.com/QuantumSenpai/Bodhini), [OCQuota](https://github.com/QuantumSenpai/ocquota), [PageSift](https://github.com/QuantumSenpai/pagesift), [Orbit](https://github.com/QuantumSenpai/orbit) and [OriginTrace](https://github.com/QuantumSenpai/origintrace). Usage Meter, ERN, Nivoryn and Outline Studio remain available in the archive. TrioCore is linked through the existing repository index. Its README fetch returned 404, and its local app metadata and profile entry supplied context.
- The Bodhini case study identifies the Best Use of Gemma 4 track award. The repository identifies the project team, and the CalTech Circle announcement names the winners. [Organizer announcement repost](https://in.linkedin.com/in/aska-biswas-227464430)
- On 2026-12-04 the [OCQuota latest release](https://github.com/QuantumSenpai/ocquota/releases/latest) and [npm package](https://www.npmjs.com/package/@kyzenn.raw/ocquota) both resolved to 0.4.0. PageSift documented 1.2.0 in its README and local manifest. Its public latest-release API returned 404 and the tags and releases lists were empty, so the portfolio links to its [source-build instructions](https://github.com/QuantumSenpai/pagesift#build-locally-alternative). The UI does not pin a version number.
- The technology index uses the profile README and the project manifests, READMEs, and local implementation paths above. The marquee uses 15 locally stored Simple Icons marks with a license file.

## Rendering and assets

- `components/portal-motion.tsx` mounts through `HeroScene`. `lib/portal-renderer.ts` and `lib/portal-shaders.ts` are lazy-loaded after the priority poster decodes. Two draws in one WebGL context cover a scissored mist pass and a static-buffer dust pass. Device, resolution and frame-budget checks select high, balanced or low effects. Reduced motion, save-data and unavailable WebGL use the static poster. Rendering suspends offscreen and on tab hide. Route cleanup releases the context and resources.
- Actual Blender MCP calls were `get_blendfile_summary_path_info`, `get_objects_summary` and two `execute_blender_code` calls. The active scene stayed selected. Blender saved the separate nine-object `art/portal-lighting.blend` study with emissive jambs, procedural basalt and ground haze. The browser uses the existing `public/portal.webp` with crop-aligned shaders, so no Blender geometry or volume assets ship to visitors.
- `public/work/` contains the genuine FraudLens, PageSift and fixture-only Orbit screenshots, OCQuota preview output framed in the Sakura palette, the Bodhini mark for its labeled privacy-safe phone concept, and the OriginTrace repository sample for its labeled comparison. Kamui uses the documented coordinator topology.
- Main changes live in `components/{project-gallery,project-media,work,portal-motion,technology-strip,hero,editorial}.tsx`, `app/globals.css`, `app/work/[slug]/page.tsx`, and `lib/{data,case-studies,technology,portal-renderer,portal-shaders}.ts`.

## Verification

- `npm run build`, `npm run lint`, `npm exec tsc -- --noEmit`, and `git diff --check` passed. The project has no npm test script.
- Production Chromium verified WebGL startup and pixel cap, pointer parallax, pause/resume, offscreen and hidden-tab suspension, context loss, unavailable WebGL, and live reduced-motion preference changes. It also verified the marquee seam and controls, fast repeated swaps, mouse drag, touch swipe and native vertical scroll, keyboard and numbered selection, metadata and case-study navigation, archive expansion, theme persistence, résumé and privacy routes, and mocked contact success and cooldown. No browser page errors.
- No horizontal overflow at 1920, 1440, 1280, 1024, 834, 768, 430, 390, 375 or 320px. Screenshots and temporary QA scripts are in `/private/tmp/portfolio-phase02/`.
- Local headless Chromium on Apple M5 through ANGLE Metal, 1440px viewport, high tier at 1160 × 638: median rAF gap 16.7ms, p95 16.8ms, maximum 16.8ms, zero long tasks over a 2.3-second sample, 278 draw calls across two passes. The renderer chunk was about 3.4KB gzip. A fixed-pointer 700ms frame comparison showed changes around the doorway and ground, with zero changed pixels in the text area at the test threshold. Mobile checks used Chromium touch emulation.

## Remaining issues and Phase 03 entry point

PageSift's documented release download remains unavailable. Formspree delivery and physical-device GPU performance were outside local verification. There are no known Phase 02 implementation blockers.

Start Phase 03 from this commit. Use the browser captures and the local production preview as the visual baseline. For rendering changes, update `lib/portal-shaders.ts` and recheck poster alignment at desktop and mobile crops. For project refreshes, update `lib/data.ts` and reverify distribution links before publishing.
