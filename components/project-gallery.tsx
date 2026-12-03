"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useCallback,useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { Project } from "@/lib/data";
import { PreviewActivity } from "./project-preview";
import { ProjectLinks } from "./project-media";
import { useCinematicPaused } from "./cinematic-story";

const number=(value:number)=>String(value).padStart(2,"0");
const wrap=(value:number,count:number)=>((value%count)+count)%count;
const range=(value:number,limit:number)=>Math.max(-limit,Math.min(limit,value));
type Drag={id:number;x:number;y:number;last:number;at:number;speed:number;origin:number;commenced:boolean};

export function ProjectGallery({projects,media}:{projects:Project[];media:ReactNode[]}){
  const count=projects.length;
  const paused=useCinematicPaused();
  const [active,setActive]=useState(0);
  const rail=useRef<HTMLDivElement>(null);
  const cards=useRef<(HTMLAnchorElement|null)[]>([]);
  const state=useRef({position:0,target:0,frame:0,time:0,visible:true,reduced:false});
  const drag=useRef<Drag|null>(null);
  const dismissClick=useRef(false);
  const step=useRef(400);
  const wheelTimer=useRef(0);

  const paint=useCallback(()=>{
    const {position}=state.current;
    cards.current.forEach((card,index)=>{
      if(!card)return;
      const d=wrap(index-position+count/2,count)-count/2;
      const distance=Math.abs(d);
      const scale=1.14-.47*Math.min(distance/2,1);
      card.style.transform=`translate3d(${d*step.current}px,0,0) scale(${scale})`;
      card.style.opacity=String(1-.66*Math.min(distance/2,1));
      card.style.visibility=distance>2.55?"hidden":"visible";
      card.style.zIndex=String(Math.round(40-distance*10));
    });
  },[count]);

  const schedule=useCallback(()=>{
    const engine=state.current;
    if(engine.reduced||paused||!engine.visible||document.hidden){
      cancelAnimationFrame(engine.frame);
      engine.frame=0;
      engine.time=0;
      engine.position=engine.target;
      paint();
      return;
    }
    if(engine.frame)return;
    const tick=(now:number)=>{
      const dt=engine.time?Math.min(now-engine.time,50):16.7;
      engine.time=now;
      engine.position+=(engine.target-engine.position)*(1-Math.exp(-dt*(drag.current?.commenced?.025:.014)));
      if(Math.abs(engine.target-engine.position)<.001){
        engine.position=engine.target;
        engine.frame=0;
        engine.time=0;
        paint();
      }else{
        paint();
        engine.frame=requestAnimationFrame(tick);
      }
    };
    engine.frame=requestAnimationFrame(tick);
  },[paint,paused]);

  const select=useCallback((to:number)=>{
    const next=wrap(Math.round(to),count);
    if(rail.current?.contains(document.activeElement)&&document.activeElement!==rail.current&&next!==wrap(Math.round(state.current.position),count))
      rail.current.focus({preventScroll:true});
    state.current.target=Math.round(to);
    setActive(next);
    schedule();
  },[count,schedule]);

  useEffect(()=>{
    const element=rail.current;
    if(!element)return;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const engine=state.current;
    function measure(){step.current=Math.max(182,element!.clientWidth*(element!.clientWidth<620?.76:.50));paint();}
    function preference(){engine.reduced=motion.matches;schedule();}
    function followHash(){
      const index=projects.findIndex(item=>location.hash===`#${item.slug}`);
      if(index>=0)select(index);
    }
    function horizontalWheel(event:WheelEvent){
      if(event.ctrlKey||event.metaKey)return;
      const delta=event.shiftKey&&Math.abs(event.deltaY)>Math.abs(event.deltaX)?event.deltaY:event.deltaX;
      if(!event.shiftKey&&Math.abs(delta)<=Math.abs(event.deltaY))return;
      if(!delta||!event.cancelable)return;
      event.preventDefault();
      const units=event.deltaMode===1?17:event.deltaMode===2?step.current:1;
      engine.target+=range(delta*units/step.current,1.15);
      clearTimeout(wheelTimer.current);
      wheelTimer.current=window.setTimeout(()=>select(engine.target),114);
      schedule();
    }
    const resize=new ResizeObserver(measure);
    const observer=new IntersectionObserver(([entry])=>{engine.visible=entry.isIntersecting;if(!engine.visible)schedule();});
    resize.observe(element);
    observer.observe(element);
    element.addEventListener("wheel",horizontalWheel,{passive:false});
    motion.addEventListener("change",preference);
    window.addEventListener("hashchange",followHash);
    document.addEventListener("visibilitychange",preference);
    measure();followHash();preference();
    return ()=>{
      resize.disconnect();observer.disconnect();
      clearTimeout(wheelTimer.current);
      cancelAnimationFrame(engine.frame);engine.frame=0;engine.time=0;
      element.removeEventListener("wheel",horizontalWheel);
      motion.removeEventListener("change",preference);
      window.removeEventListener("hashchange",followHash);
      document.removeEventListener("visibilitychange",preference);
    };
  },[projects,paint,schedule,select]);

  function start(event:PointerEvent<HTMLDivElement>){
    if(!event.isPrimary||event.button!==0)return;
    clearTimeout(wheelTimer.current);
    dismissClick.current=false;
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,last:event.clientX,at:event.timeStamp,speed:0,origin:state.current.position,commenced:false};
  }
  function move(event:PointerEvent<HTMLDivElement>){
    const current=drag.current;
    if(!current||current.id!==event.pointerId)return;
    const x=event.clientX-current.x,y=event.clientY-current.y;
    if(!current.commenced){
      if(Math.abs(y)>8&&Math.abs(y)>Math.abs(x)){drag.current=null;return;}
      if(Math.abs(x)<8)return;
      current.commenced=true;
      dismissClick.current=true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging="true";
    }
    const dt=event.timeStamp-current.at;
    if(dt>0)current.speed=(event.clientX-current.last)/dt;
    current.last=event.clientX;
    current.at=event.timeStamp;
    state.current.target=current.origin-x/step.current;
    schedule();
  }
  function end(event:PointerEvent<HTMLDivElement>,cancelled=false){
    const current=drag.current;
    if(!current||current.id!==event.pointerId)return;
    drag.current=null;
    delete event.currentTarget.dataset.dragging;
    if(!current.commenced)return;
    const inertia=event.timeStamp-current.at<100?range(current.speed*128/step.current,1.1):0;
    select(cancelled?current.origin:state.current.target-inertia);
  }
  function choose(index:number){
    const base=Math.round(state.current.target);
    const difference=wrap(index-base+count/2,count)-count/2;
    select(base+difference);
  }

  const project=projects[active];
  return (
    <div className="gallery threshold-gallery" role="region" aria-roledescription="carousel" aria-label="Featured projects"
      onKeyDown={event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key!=="ArrowLeft"&&event.key!=="ArrowRight"))return;
        event.preventDefault();
        select(state.current.target+(event.key==="ArrowRight"?1:-1));
      }}>
      <div className="gallery-info" key={project.slug}>
        <div><p className="eyebrow">{project.status}</p><h3>{project.title}</h3></div>
        <div><p className="gallery-description">{project.description}</p><p className="tech">{project.tags.join(" / ")}</p><ProjectLinks project={project}/></div>
      </div>
      <div className="gallery-stack" ref={rail} tabIndex={0} aria-label="Browse featured projects with the left and right arrow keys"
        onPointerDown={start} onPointerMove={move} onPointerUp={end}
        onPointerCancel={event=>end(event,true)} onLostPointerCapture={event=>{if(event.target===event.currentTarget)end(event,true);}}
        onPointerLeave={event=>{if(!drag.current?.commenced)end(event,true);}}
        onDragStart={event=>event.preventDefault()}
        onClickCapture={event=>{if(dismissClick.current&&event.detail!==0){dismissClick.current=false;event.preventDefault();event.stopPropagation();}}}>
        {projects.map((item,index)=>(
          <Link href={`/work/${item.slug}`} key={item.slug} id={item.slug} prefetch={false} draggable={false}
            ref={node=>{cards.current[index]=node;}} data-depth={index===active?"front":"side"} inert={index!==active}
            className={`gallery-card gallery-${item.slug}`} aria-label={`${item.title} case study`}>
            <PreviewActivity.Provider value={index===active}>{media[index]}</PreviewActivity.Provider>
            <div className="gallery-caption"><div><strong>{item.title}</strong><span>{item.discipline}</span></div><span className="gallery-card-id">{number(index+1)} <ArrowUpRight /></span></div>
          </Link>
        ))}
      </div>
      <div className="gallery-nav">
        <button className="button secondary" aria-label="Previous project" type="button" onClick={()=>select(state.current.target-1)}><ArrowLeft/></button>
        <p className="gallery-count tech" aria-live="polite">{number(active+1)} / {number(count)}<span className="sr-only">, {project.title}</span></p>
        <button className="button secondary" aria-label="Next project" type="button" onClick={()=>select(state.current.target+1)}><ArrowRight/></button>
        <nav className="work-index" aria-label="Select a featured project">
          {projects.map((item,index)=><button key={item.slug} type="button" aria-current={index===active?"true":undefined} aria-label={`Show ${item.title}`} onClick={()=>choose(index)}>{number(index+1)}</button>)}
        </nav>
      </div>
    </div>
  );
}
