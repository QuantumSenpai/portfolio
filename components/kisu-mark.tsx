export function KisuMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true" width="16" height="16">
      <path d="M3.7 1.5h3.6L4.2 14.5H.6zM11.75 1.5h4l-5.8 6.2 4 6.8H9.8L6.2 7.9z" fill="currentColor" />
    </svg>
  );
}

export function KisuWordmark({ className }: { className?: string }) {
  return <span className={className} aria-hidden="true"><KisuMark /><span>ISU</span></span>;
}
