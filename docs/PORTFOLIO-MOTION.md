# Homepage motion map

| Moment | Lead and overlap | Settle |
| --- | --- | --- |
| Homepage opening | The Kisu mark appears on a blue field. The aperture starts at 220 ms. The two name lines follow at 285 and 325 ms. | The opening clears at 720 ms. It plays on each unanchored page load. Deep links, paused motion, and reduced-motion visits go straight to the page. |
| Studio opening | The same mark and aperture play on a fresh load. | The opening clears at 560 ms. Navigation inside Studio uses a short transition. |
| Hero to work | The portrait moves with the page. The title introduces an image-free project index with Kamui Cloud open. | Native disclosure closes the active project when another opens. Hover adds a short underline and the icon changes with its expanded state. |
| Section notes | Caveat lettering wipes in from left to right as each note enters view. The arrow starts drawing as the text finishes. | The existing text stays readable without JavaScript or with motion disabled. |
| Brand ring | React Bits Circular Text orbits the Kisu mark. Pointer hover changes speed, and dragging can add inertia. | The frame loop pauses offscreen or when the tab is hidden. Reduced motion and the site preference make the mark static. |
| Tech stack | Two identical logo rows move as a single continuous strip. | Hover, keyboard focus, and offscreen visibility stop the movement. The motion preference and reduced motion use a static, horizontally scrollable row. |
| Experience | The accent line fills toward the last date as the timeline crosses the reading position. Research and role details open and close at their measured height. | The timeline and native disclosures remain available with motion disabled. |
| Achievements and reel | Bento photos reveal their titles and categories on hover or focus. A preview moves in at the bottom of the page, with the image and its full details. | Touch layouts keep the labels visible. The preview restores focus on close. The gallery leads into the featured edits and portrait Shorts rail. |
| Theme | The current viewport crossfades when changing themes. | Browsers without view transitions ease their surface colors. Reduced motion switches immediately. |
| Contact | The form sits on a contrasting panel. A small handwritten prompt connects the headline to its fields. | The form keeps the same validation and consent flow. Focus and reduced-motion settings remain available. |

Wheel, trackpad, touch, and keyboard scrolling use browser-native behavior. In-page links use the browser’s smooth scroll when motion is enabled. The experience line updates only near its section, and project, archive, and role disclosures animate to their measured heights. [React Bits Circular Text](https://reactbits.dev/text-animations/circular-text) · [React Bits Blur Text](https://reactbits.dev/text-animations/blur-text) · [21st Interactive Accordion](https://21st.dev/%40jatin-yadav05/components/interactive-accordion) · [21st Logo Marquee](https://21st.dev/@ddoemonn/components/logo-marquee)

## Sakuga reactions

The public site and Studio use the shared runtime from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx), pinned to revision `58e1fae697fde98957d4bdad21e9ae8184bed7bf`. The MIT notice is in `public/sakuga-vfx/LICENSE`. The runtime loads during idle time or on the first eligible interaction. Native buttons, links, disclosures, and form controls keep their normal interactions. Primary actions use a burst and ink lettering, switches use a slash, and smaller controls use accent wedges. Reduced motion and the site's motion preference disable these reactions.
