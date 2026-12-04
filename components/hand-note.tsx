import type { ReactNode } from "react";

export function HandNote({ children, arrow, className }: { children: ReactNode; arrow?: boolean; className?: string }) {
  return (
    <span className={className ? `hand-note ${className}` : "hand-note"} data-hand-note>
      <span className="hand-note-ink">{children}</span>
      {arrow && <svg aria-hidden="true" viewBox="0 0 68 31" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength="100" d="M2 23c10 2 24 1 30-6 5-6 0-11-4-7-4 4 2 10 12 7 8-2 16-6 23-12m-10 2 10-2-3 10" />
      </svg>}
    </span>
  );
}
