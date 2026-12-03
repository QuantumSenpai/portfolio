import Image from "next/image";
import { MotionArea } from "./motion-area";

export function StudioLandscape({ closing = false }: { closing?: boolean }) {
  return (
    <figure className={closing ? "studio-print studio-print-closing" : "studio-print"}>
      <MotionArea className="studio-landscape">
        <Image src={closing ? "/studio/late-afternoon.webp" : "/studio/afternoon.webp"} alt="An illustrated hillside studio with a terracotta roof, greenhouse and winding path under a bright cloud-filled sky" fill
          sizes={closing ? "(max-width: 740px) 90vw, 41vw" : "(max-width: 780px) 94vw, 55vw"} priority={!closing} />
        {!closing && <svg className="weather-vane" viewBox="0 0 58 52" aria-hidden="true">
          <path d="M29 45V22m-5 23h10" stroke="#35483d" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <g className="weather-arm" stroke="#35483d" strokeWidth="1.5" strokeLinejoin="round">
            <path d="m7 22 34-1m-5-4 8 4-8 4" fill="none"/>
            <path d="M8 22 4 18l14 1 4 3-4 4-14 1z" fill="#da8a66"/>
            <circle cx="29" cy="22" r="2" fill="#fff3d7"/>
          </g>
        </svg>}
        <i className="vertical-paper-edge" aria-hidden="true" />
      </MotionArea>
      {!closing && <figcaption><span>The hillside studio</span><span>Digital illustration</span></figcaption>}
    </figure>
  );
}
