import Image from "next/image";
import type { ReactNode } from "react";

type HeroSceneProps = {
  poster?: string;
  children?: ReactNode;
};

/** Decorative layer. Phase 02 can mount an effect above the static poster. */
export function HeroScene({ poster = "/portal.webp", children }: HeroSceneProps) {
  return (
    <div className="hero-scene" aria-hidden="true" inert>
      <Image src={poster} alt="" fill priority sizes="100vw" />
      {children && <div className="hero-effects">{children}</div>}
    </div>
  );
}
