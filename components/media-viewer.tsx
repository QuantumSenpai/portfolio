"use client";

import { useId,useRef,useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";

export function MediaViewer({src,width,height,alt,caption,heading,unoptimized,sizes = "(max-width:767px) 90vw, 42vw"}:{src:string;width:number;height:number;alt:string;caption:string;heading?:string;unoptimized?:boolean;sizes?:string}){
  const title=useId();
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  return (
    <figure className="personal-media">
      <button ref={trigger} className="media-trigger" aria-label={`Enlarge ${alt || caption || "image"}`} onClick={()=>{setOpen(true);dialog.current?.showModal();}}>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} unoptimized={unoptimized}/>
        <span aria-hidden="true"><Maximize2 size={16}/></span>
      </button>
      <figcaption>{heading && <h3>{heading}</h3>}<span>{caption}</span></figcaption>
      <dialog className="portfolio-dialog" ref={dialog} aria-labelledby={title} onClose={()=>{setOpen(false);trigger.current?.focus();}}>
        <div className="dialog-head"><span id={title}>{alt || caption || "Image"}</span><button type="button" aria-label="Close image" onClick={()=>dialog.current?.close()}><X size={19}/></button></div>
        {open && <Image src={src} alt={alt} width={width} height={height} sizes="(max-width:767px) 94vw, 82vw" unoptimized={unoptimized}/>}
        <p>{caption}</p>
      </dialog>
    </figure>
  );
}
