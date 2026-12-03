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

## Earlier Wayfarer rig

The retained `art/wayfarer-cinematic.blend` and its runtime GLB were produced by the version of `art/build-cinematic.py` at `4197cf0`. This earlier composition used a seven-clip armature over the matched landscape plate. The active pipeline below exports to separate paths.

## Through the Threshold

| Asset | Provenance | Usage |
| --- | --- | --- |
| `art/threshold-character.blend` and `public/cinematic/threshold.glb` | Original rig, joint animation, wardrobe, katana, scabbard and standalone skinned export from `art/build-cinematic.py` | Runtime character, stone and eleven named clips |
| `art/threshold-blade.blend`, `signature-blade.glb` and `signature-blade.webp` | The same hand-bound prop geometry extracted by `art/render-signature.py` and rendered with Blender Cycles | Achievements and memories studio imagery, editable and runtime-ready standalone exports |
| `public/cinematic/terrain-{albedo,normal,roughness}.webp` | Rob Tuytel’s [Rocks Ground 04](https://polyhaven.com/a/rocks_ground_04), [CC0](https://polyhaven.com/license). Converted from Poly Haven’s 1K downloads | 768px albedo and tangent-space OpenGL normal maps, 384px roughness. The base color was desaturated for the graphite palette. Applied to actual height-field and rock geometry |
| `public/cinematic/threshold-{arrival,return}.webp` | Live Three.js frame captures with foreground typography hidden | Independent static and reduced-motion fallbacks |
| `public/journey/nexbyte-{team,award}.webp` | Cropped photographs from the user’s local `Hacktoberfest × AKI Hacks 2026 team win.png` | Genuine memories. Event and team identified in the source image, track corroborated by the organizer announcement and Bodhini project |
| `public/journey/vbyld-participation.webp` | User’s local Ministry of Youth Affairs & Sports / MY Bharat certificate for online quiz participation | Participation certificate only, dated 17 September 2026. No independent credential URL was visible |
| `public/kyzenn.svg`, favicon/PNG exports and `components/monogram.tsx` | Original blade-inspired vector silhouette and hand-authored signature paths | Navigation, loader, footer, About, icons and social preview |

The official [Jujutsu Kaisen 0 character announcement](https://jujutsukaisen-movie.jp/news/2021_1004.html) informed the ivory jacket, modern shape and reserved posture. No franchise assets are bundled. The original project rail implements inertial motion independently. The [reference repository](https://github.com/Animmaster/Smooth-scroll-Slider) was used for interaction direction and supplied no code to this build.

The two browser shots share one perspective scene and one GPU context. The landscape has procedural elevation, textured PBR rock materials, shadow-map and contact-shadow passes, and obscured distance through fog. Desktop puddles use a 384 × 232 planar reflection (reduced further on Balanced), sampled with ripples and a shore mask. Low quality retains the lit terrain and emissive portal with simplified surface shading. Sky, mist and dust use shader and geometry layers. The skin and clothing deformation are authored, with approximate foot contact and no simulation claim.

From the repository root, run `blender -b -t 4 -P art/build-cinematic.py` first to rebuild the source character scene and runtime GLB. Then run `blender -b -t 4 -P art/render-signature.py` to rebuild the extracted prop scene and studio PNG. The prop script accepts `THRESHOLD_PROP_PNG` as its render destination. Convert the transparent PNG to WebP for the site.
