"use client";

import { useId,useRef } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";

export function MediaViewer({src,width,height,alt,caption}:{src:string;width:number;height:number;alt:string;caption:string}){
  const title=useId();
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  return (
    <figure className="personal-media">
      <button ref={trigger} className="media-trigger" aria-label={`Enlarge ${alt}`} onClick={()=>dialog.current?.showModal()}>
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width:767px) 90vw, 42vw"/>
        <span aria-hidden="true"><Maximize2 size={16}/></span>
      </button>
      <figcaption>{caption}</figcaption>
      <dialog className="portfolio-dialog" ref={dialog} aria-labelledby={title} onClose={()=>trigger.current?.focus()}>
        <div className="dialog-head"><span id={title}>{alt}</span><button type="button" aria-label="Close image" onClick={()=>dialog.current?.close()}><X size={19}/></button></div>
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width:767px) 94vw, 82vw"/>
        <p>{caption}</p>
      </dialog>
    </figure>
  );
}
