import { KisuMark } from "./kisu-mark";

export function EntryCover() {
  return <div className="entry-cover" aria-hidden="true">
    <span className="entry-cap entry-cap-top" />
    <span className="entry-cap entry-cap-bottom" />
    <svg className="entry-speed-lines" viewBox="0 0 440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 8 106 61 0 19ZM0 48 76 80 0 56ZM0 211 91 174 0 219ZM0 251 111 193 0 260ZM440 7 329 64 440 17ZM440 51 368 82 440 59ZM440 211 350 171 440 219ZM440 251 332 193 440 260Z" />
      <path d="M58 0 135 49 69 0ZM383 0 312 48 372 0ZM71 260 143 213 81 260ZM369 260 302 213 359 260Z" />
    </svg>
    <div className="entry-brand"><KisuMark /></div>
  </div>;
}
