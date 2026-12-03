import type { ReactNode } from "react";
import { folders, type FolderSlug } from "@/lib/folders";
import { MotionArea } from "./motion-area";

function Note({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <text className="artifact-note" x={x} y={y} textAnchor="middle">{children}</text>;
}

function Rack({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path className="diagram-paper" d="m0 6 28-14 50 18-30 16Z M0 6v27l48 19V26 M48 52l30-16V10"/>
    <path d="m7 21 25 10m-24-3 25 10M59 34l11-6"/><circle className="diagram-fill" cx="39" cy="39" r="2.5"/>
  </g>;
}

type Drawing = () => ReactNode;
const drawings: Record<FolderSlug, Drawing> = {
  "kamui-cloud": () => <>
    <path className="diagram-guide" d="m90 166 153-77 182 58-152 78Z"/>
    <path className="diagram-dotted" d="M120 153 243 111l127 38M243 111l-14 65"/>
    <Rack x={72} y={130}/><Rack x={195} y={158}/><Rack x={330} y={126}/>
    <g transform="translate(207 41)">
      <path className="diagram-paper" d="m1 16 40-18 51 18-38 20Z M1 16v21l53 20V36m0 21 38-19V16"/>
      <path d="m24 17 18-8 27 8-18 9Z m-10 29 7 3"/>
    </g>
    <circle className="diagram-fill artifact-job" cx="246" cy="110" r="5"/>
    <Note x={246} y={25}>COORDINATOR</Note><Note x={114} y={208}>WORKER A</Note><Note x={239} y={239}>WORKER B</Note><Note x={374} y={205}>WORKER C</Note>
  </>,
  fraudlens: () => <>
    <path className="diagram-dotted" d="M112 129h56m123 0h53m0-58v115m0-115h32m-32 58h32m-32 57h32"/>
    <g transform="translate(17 95)">
      <rect className="diagram-paper" width="94" height="60" rx="7"/><path d="M0 18h94m15 17h22M14 40h24m-24 8h15"/><rect x="68" y="33" width="14" height="12" rx="1"/>
    </g>
    <g transform="translate(168 79)">
      <path className="diagram-paper" d="m0 16 34-16h81v85l-33 16H0z M0 16h82v85m0-85 33-16"/>
      <path d="M16 72h13V59h13V47h13V34h12 M16 80h49"/>
    </g>
    <rect className="diagram-paper" x="376" y="54" width="94" height="33" rx="4"/><rect className="diagram-highlight artifact-review" x="376" y="112" width="94" height="33" rx="4"/><rect className="diagram-paper" x="376" y="170" width="94" height="33" rx="4"/>
    <circle className="diagram-fill artifact-payment" cx="115" cy="129" r="5"/>
    <Note x={64} y={177}>PAYMENT</Note><Note x={209} y={206}>RULES + MODEL</Note><Note x={423} y={75}>ALLOW</Note><Note x={423} y={133}>REVIEW</Note><Note x={423} y={191}>BLOCK</Note>
  </>,
  bodhini: () => <>
    <path className="diagram-dotted" d="M130 129h45m126 0h40"/>
    <g transform="translate(39 85)">
      <rect className="diagram-paper" width="91" height="75" rx="5"/><path d="M13 22h44m-44 16h30m-30 16h51"/><rect x="64" y="18" width="12" height="12" rx="2"/>
    </g>
    <g transform="translate(172 35)">
      <rect className="diagram-paper" width="129" height="173" rx="12"/><path d="M52 10h25m-26 152h26m-57-101v-11h13m76 11v-11H96M20 104v11h13m76-11v11H96"/>
      <path className="diagram-guide" d="M34 69h60m-60 11h42M34 91h49m-49 11h35"/>
      <path className="diagram-accent artifact-scan" d="M24 70h81"/>
    </g>
    <g transform="translate(341 82)"><rect className="diagram-paper" width="115" height="83" rx="4"/><path d="M16 21l4 4 7-9m-11 25 4 4 7-9m-11 25 4 4 7-9"/><path className="diagram-accent artifact-fields" d="M39 22h48m-48 20h57M39 62h40"/></g>
    <Note x={84} y={186}>DOCUMENT</Note><Note x={236} y={234}>ON-DEVICE SCAN</Note><Note x={397} y={187}>REVIEW FIELDS</Note>
  </>,
  ocquota: () => <>
    <path className="diagram-guide" d="M78 194h343l-22 21H53Z"/>
    <g transform="translate(67 45)">
      <rect className="diagram-paper" width="344" height="145" rx="8"/><path d="M0 27h344m-133 0v118"/>
      <circle cx="15" cy="13" r="2"/><circle cx="25" cy="13" r="2"/><circle cx="35" cy="13" r="2"/>
      <path d="m18 52 6 5-6 5m11 0h12m-23 13h67m-67 11h44m-44 14h78m-78 11h46"/>
      <rect x="229" y="61" width="90" height="10" rx="2"/><rect className="diagram-fill artifact-meter" x="229" y="61" width="53" height="10" rx="2"/>
      <rect x="229" y="107" width="90" height="10" rx="2"/><rect className="diagram-meter-quiet" x="229" y="107" width="36" height="10" rx="2"/>
      <Note x={169} y={18}>OCQUOTA</Note><Note x={274} y={54}>ALLOWANCE</Note><Note x={274} y={100}>LOCAL USAGE</Note>
    </g>
    <path className="diagram-accent artifact-cursor" d="M130 164v8"/>
  </>,
  pagesift: () => <>
    <path className="diagram-dotted" d="M221 124h81m-7-6 7 6-7 6"/>
    <g transform="translate(33 52)">
      <rect className="diagram-paper" width="188" height="148" rx="7"/><path d="M0 24h188"/>
      <circle cx="14" cy="12" r="2"/><circle cx="24" cy="12" r="2"/><circle cx="34" cy="12" r="2"/>
      <rect className="diagram-guide" x="20" y="43" width="60" height="38" rx="3"/>
      <path d="M94 47h63m-63 12h70m-70 12h41 M23 106h142m-142 11h127m-127 11h90"/>
      <rect className="diagram-highlight artifact-select" x="14" y="91" width="158" height="48" rx="4"/>
    </g>
    <g transform="translate(302 70)"><path className="diagram-paper" d="M0 0h116l24 23v84H0Z m116 0v23h24"/>
      <path d="m23 43-8 7 8 7m12-15 9 8-9 8m-12 15h64m-64 11h50"/><path className="diagram-accent artifact-fields" d="M57 47h43m-43 10h56"/>
    </g>
    <Note x={132} y={224}>BROWSER PAGE</Note><Note x={369} y={202}>EXTRACTED FIELDS</Note>
  </>,
  orbit: () => <>
    <ellipse className="diagram-dotted" cx="240" cy="127" rx="159" ry="67" transform="rotate(-11 240 127)"/>
    <g transform="translate(96 83)">
      <path className="diagram-paper" d="M0 0h97v84H0Z M13 20h59M13 36h45M13 52h52"/>
      <path className="diagram-accent" d="M85 65v14m-7-7h14"/>
    </g>
    <g transform="translate(287 49)">
      <rect className="diagram-paper" width="117" height="115" rx="6"/><path d="M0 23h117M13 40h34m13 0h43m-90 13h34m13 0h43m-90 13h34m13 0h43M13 88h90"/>
    </g>
    <path className="diagram-dotted" d="M196 123h82m-7-7 7 7-7 7"/>
    <g transform="translate(202 112)"><g className="artifact-idea"><rect className="diagram-highlight" width="27" height="23" rx="3"/><path d="M5 8h16M5 14h9"/></g></g>
    <Note x={143} y={193}>CAPTURED IDEA</Note><Note x={343} y={35}>PROJECT BOARD</Note><Note x={248} y={226}>SAVED IN THIS BROWSER</Note>
  </>,
  origintrace: () => <>
    <g transform="translate(38 50)">
      <rect className="diagram-paper" width="167" height="116" rx="5"/><circle cx="47" cy="35" r="12" className="diagram-highlight"/>
      <path d="m15 93 44-35 25 20 40-38 29 29v24Z"/><path className="diagram-accent diagram-dotted" d="M79 20h70v66H79Z" />
    </g>
    <g transform="translate(272 50)">
      <rect className="diagram-paper" width="167" height="116" rx="5"/><path d="m14 81 38-28 23 26 50-53 29 37v33H14Z"/>
      <path className="diagram-accent artifact-compare" d="M112 14h41v27m0 28v28h-41"/>
    </g>
    <path className="diagram-dotted" d="M205 107h62m-7-6 7 6-7 6M121 171v30h232v-30"/>
    <g className="artifact-fields"><rect className="diagram-paper" x="168" y="190" width="144" height="38" rx="4"/><Note x={240} y={214}>VISIBLE DIFFERENCES</Note></g>
    <Note x={120} y={37}>ORIGINAL</Note><Note x={355} y={37}>EDITED VARIANT</Note>
  </>,
};

export function EngineeringArtifact({ slug }: { slug: FolderSlug }) {
  const { diagram, caption } = folders[slug];
  return (
    <figure className="engineering-artifact">
      <MotionArea className="artifact-drawing">
        <svg viewBox="0 0 490 252" role="img" aria-label={diagram} className="artifact-ink">
          {drawings[slug]()}
        </svg>
      </MotionArea>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
