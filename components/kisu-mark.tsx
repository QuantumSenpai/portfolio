import visor from "@/lib/visor.json";

export function KisuMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 100" aria-hidden="true" width="16" height="16">
      <path d={visor.path} fillRule="evenodd" fill="currentColor" />
    </svg>
  );
}

export function KisuWordmark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 400 100" aria-hidden="true" width="128" height="32">
      <path d={visor.path} fillRule="evenodd" fill="var(--visor-blue, #76c6ff)" />
      <path transform="translate(145 18) skewX(-11.31)" fill="currentColor"
        d="M0 0H20V22L43 0H69L36 31L68 64H40L20 42V64H0Z M73 0H94V64H73Z M117 0H174L169 16H124V24H160L171 35V52L159 64H100L105 48H150V40H115L103 29V13Z M180 0H201V46H230V0H251V50L237 64H194L180 50Z" />
    </svg>
  );
}
