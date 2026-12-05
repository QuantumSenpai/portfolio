import { KisuMark } from "./kisu-mark";

export function EntryCover() {
  return <div className="entry-cover" aria-hidden="true">
    <span className="entry-cap entry-cap-top" />
    <span className="entry-cap entry-cap-bottom" />
    <div className="entry-brand"><KisuMark /></div>
  </div>;
}
