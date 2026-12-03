# Cinematic asset manifest

The local portfolio serves the assets below from its own origin. The source art stays in the repository outside the public directory.

| Asset path | Source and project | Media and provenance | Optimization | Fallback |
| --- | --- | --- | --- | --- |
| `public/kyzenn.svg` | Original Kyzenn geometric mark | SVG drawn for this portfolio | 64-unit monochrome artwork, with a matching inline navigation mark | `public/favicon.ico`, sized PNG icons and Apple touch icon |
| `public/portal.webp` | Phase 01 generated original | Opening landscape with silhouette | 1920px optimized WebP, first impression and reduced motion | Dark static hero |
| `public/cinematic/portal-plate.webp` | ImageGen clean-plate edit of the Phase 01 original | Matched landscape with the original silhouette removed for character compositing | 1920px optimized WebP, loaded when the story is in range | `public/portal.webp` |
| `public/cinematic/wayfarer.glb` | `art/build-cinematic.py` and `art/wayfarer-cinematic.blend` | Original Blender armature, character, cloak, blade, and basalt geometry with baked clips | Lightweight mesh, plain materials, selected-object export, no textures or offscreen GLB preload | Opening and return stills |
| `public/cinematic/return.webp` | Browser render of the final real-time frame | Original matched finale still from the same plate, model and stone | Optimized WebP, lazily loaded | Dark contact stage |
| `public/work/fraudlens-walkthrough.webm` | [FraudLens desktop walkthrough](https://github.com/QuantumSenpai/fraudlens/tree/main/frontend/screenshots/recordings), checkout `98fb4d2` | Original repository walkthrough, project source marked MIT | 1080px VP9, 24fps, audio stripped, active visible card only | `public/work/fraudlens.webp` |
| `public/work/outline-workflow.mp4` | [Outline Studio workflow GIF](https://github.com/QuantumSenpai/outline-studio/blob/main/docs/assets/workflow.gif), checkout `b2566a9` | Original repository demonstration, manual playback in the archive | 720px H.264, 20fps, no audio, fast start | `public/work/outline-workflow.webp`, converted from the corresponding repository still |
| `public/work/{bodhini-mark,fraudlens,ocquota,orbit,origintrace,pagesift}.webp` | Existing Phase 02 assets | Project artwork, product screenshots and fixture-only media described in their case studies | Existing WebP files | Project descriptions and case-study links |
| `public/technology/*.svg` | Simple Icons | Technology marks, with license in the asset folder | Small vector masks | Technology wordmarks |
| `public/profile.jpg` | Historic portfolio portrait | Original portfolio asset, retained on disk | Historic source file | Personal identity text |
| YouTube IDs in `lib/data.ts` | Historic KyzennFxx reel and shorts | Click-to-load YouTube embeds. Media rights remain with the source publishers and underlying rights holders | No rehosting or autoplay. Preserve the existing player and thumbnails | Thumbnail and channel link |

## Recovered sections and historical differences

- The original Next.js home in `eb4748b` mounted Research, Skills, Reel and filmstrip dividers. Research is restored as a short editorial entry using the verified current internship record. Skills is represented by the current Expertise and technology index. The reel is visible on the page again and retains the original clips and rail.
- The pre-revamp tree at `345d7dd` also mounted Experience, GitHub activity and the existing contact form. Their current equivalents stay in place. The historical standalone services data remains available and the contact form retains its service choices. The decorative filmstrip has been superseded by the cinematic section transitions.
- No MP4, WebM or character rig was found in tracked pre-revamp portfolio history. Project recordings were recovered from the associated product repositories. The previously supplied external portal MP4 remains a reference, with no redistribution rights established here.
- The prior ownership verification HTML was restored from `345d7dd`. The former favicon and logo graphics remain available in Git history and the Phase 02 poster is preserved.

## Rebuilding the rig

Run Blender in background mode from the repo root with `blender -b -t 4 -P art/build-cinematic.py`. It imports the dedicated `art/portal-lighting.blend` study into a separate scene and saves `art/wayfarer-cinematic.blend` and the runtime GLB. The source blend contains camera keys and opening and return shot markers. The browser uses a re-timed seven-clip armature over the matched landscape plate. This keeps the live actor and rock in three dimensions and the expensive landscape lighting in the plate.
