# Portfolio revamp

## Current phase

Phase 02 cinematic storytelling iteration complete locally. It builds on the Phase 01 revamp at `41e4738` and the verified Phase 02 project exhibition at `5469df4`. The current production preview is at `http://127.0.0.1:4204`.

## Checkpoints

- Recovery reviewed the original Next.js implementation at `eb4748b`, the pre-revamp tree at `345d7dd`, and the intervening media history. The historical research entry and visible motion reel are restored. Skills remain in Expertise. The old portrait and verified ownership HTML are available. No tracked MP4 or WebM was present in the original portfolio tree.
- Product source recovery found the genuine FraudLens WebM and Outline Studio workflow GIF. Both are shipped in smaller local formats. The FraudLens video plays only on the active visible panel. The archive workflow has manual playback. The YouTube reel retains its click-to-load embeds.
- Blender MCP `get_objects_summary` confirmed the active scene before work. The standalone Blender 5.3 runtime then generated a separate character and camera project with `art/build-cinematic.py`. The open user scene was preserved.
- Browser review exposed early disappearance of the actor during approach, offscreen playback during skip, and a mobile crop that put the silhouette under the heading. The framing and timeline were corrected and verified again.

## Changed implementation and assets

- `components/cinematic-story.tsx` and `lib/cinematic-timeline.ts` own the opening mark, eleven story states, scroll progression, reversible crossing, wind interaction, pause, and skip. The existing gallery and brand strip remain in place. Contact integrates the finale while retaining the contact form and verified links.
- `lib/cinematic-engine.ts` and `lib/portal-shaders.ts` use one lazy Three.js WebGL context reattached between shots. IK-authored walk and kneel clips, weighted cloak bones, real-time sword and rock geometry, pointer-damped wind, localized mist/dust, ambient lightning, and stone-contact dust run on one clock. The landscape uses a matched plate and an optical push timed to scroll. Filename-level provenance and fallbacks are in [the asset manifest](docs/CINEMATIC_ASSETS.md).
- `art/wayfarer-cinematic.blend` contains the original skeleton, seven clips, geometry, source environment and two keyed cameras. `public/cinematic/wayfarer.glb` is the approximately 263 KB browser asset and is loaded after the poster. `portal-plate.webp` is the matched clean plate. `return.webp` is a baked browser frame from the actual settled character pose.
- `components/{hero,hero-scene,contact,footer,monogram,recovered-work,project-preview,project-gallery,project-media,work,technology-strip,nav}.tsx`, `app/{page,layout}.tsx`, and `app/globals.css` integrate the effects, media and new mark without changing deployment or the contact API. The original portrait and Phase 01 poster remain retained.

## Verification

- `npm run build`, `npm run lint`, TypeScript checking and staged whitespace checks passed. There is no npm test script.
- Production Chromium verified the approximately 788ms logo introduction, SVG favicon, portal response, pausing, camera reversal, skip/back navigation, active and inactive video playback, marquee, restored research, close-up finale, hidden and offscreen suspension, WebGL loss and startup failure, touch controls and gallery swipe, reduced-motion zero-GLB startup, and résumé, privacy and mocked contact. All ten viewport widths from 320 to 1920px passed the overflow check.
- On Apple M5 / ANGLE Metal at a 1440 × 920 viewport the high tier rendered at 1046 × 668. A 2.52-second rAF sample measured a 16.7ms median, 16.8ms p95, 16.8ms maximum, and zero long tasks during the sample. Chromium recorded one context across the two shots. A separate shader probe observed a 900ms storm pulse above its low visibility threshold and verified context disposal when navigating to the résumé.
- Screenshots, a short MP4 assembled from actual browser frames, and browser scripts are in `/private/tmp/portfolio-cinematic/`. The screenshots include desktop arrival and crossing, desktop finale, and high-DPR mobile arrival and finale.

## Limits and next step

The landscape is a composited photograph-like plate. The character is an original art-directed silhouette with authored IK and bone-driven cloth. Extreme closeups can expose approximate foot contact and folded geometry. Physical-device GPU and assistive-technology verification remain open. The contact test intercepted the request and did not send email.

The next iteration can start from this local cinematic build for the comprehensive layout polish. Keep `lib/cinematic-timeline.ts` and the asset manifest as the integration reference. The capture set establishes baseline framing and motion. For any camera or character changes, recheck the final blade/stone alignment and regenerate the matching return poster from the live finale. No deployment or DNS change has been made.

## Portfolio data baseline

- GitHub MCP `list_repositories` returned 45 accessible repositories. `fetch_file` retrieved the [profile README](https://github.com/QuantumSenpai/QuantumSenpai/blob/main/README.md), the primary project READMEs and selected manifests. Sources included Kamui's `api/go.mod` and `agent/Cargo.toml`, FraudLens's backend requirements, and Bodhini, OCQuota and Orbit package manifests. `get_repo` confirmed PageSift metadata.
- Featured order is [Kamui Cloud](https://github.com/nimbuslabs-dev/kamui-cloud), [FraudLens](https://github.com/QuantumSenpai/fraudlens), [Bodhini](https://github.com/QuantumSenpai/Bodhini), [OCQuota](https://github.com/QuantumSenpai/ocquota), [PageSift](https://github.com/QuantumSenpai/pagesift), [Orbit](https://github.com/QuantumSenpai/orbit) and [OriginTrace](https://github.com/QuantumSenpai/origintrace). Usage Meter, ERN, Nivoryn and Outline Studio remain available in the archive. TrioCore is linked through the existing repository index. Its README fetch returned 404, and its local app metadata and profile entry supplied context.
- The Bodhini case study identifies the Best Use of Gemma 4 track award. The repository identifies the project team, and the CalTech Circle announcement names the winners. [Organizer announcement repost](https://in.linkedin.com/in/aska-biswas-227464430)
- On 2026-12-04 the [OCQuota latest release](https://github.com/QuantumSenpai/ocquota/releases/latest) and [npm package](https://www.npmjs.com/package/@kyzenn.raw/ocquota) both resolved to 0.4.0. PageSift documented 1.2.0 in its README and local manifest. Its public latest-release API returned 404 and the tags and releases lists were empty, so the portfolio links to its [source-build instructions](https://github.com/QuantumSenpai/pagesift#build-locally-alternative). The UI does not pin a version number.
- The technology index uses the profile README and the project manifests, READMEs, and local implementation paths above. The marquee uses 15 locally stored Simple Icons marks with a license file.
