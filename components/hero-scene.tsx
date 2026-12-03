import Image from "next/image";
import type { ReactNode } from "react";

type HeroSceneProps = {
  poster?: string;
  children?: ReactNode;
  priority?: boolean;
};

/** Shared cinematic layers. The original poster is independently rendered. */
export function HeroScene({ poster = "/cinematic/threshold-arrival.webp", children, priority = true }: HeroSceneProps) {
  return (
    <div className="hero-scene" aria-hidden="true" inert>
      <Image src={poster} alt="" fill priority={priority} sizes="100vw" />
      <div className="cinematic-layer">
        {children}
      </div>
      <div className="cinematic-exposure" />
    </div>
  );
}
