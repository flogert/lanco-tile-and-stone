"use client";
import {useEffect,useRef} from "react";
import Photo from "./photo";

type Slide={id:string;title:string};
export default function Bento({slides,launch}:{slides:Slide[];launch:(index:number)=>void}){
 const grid=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!grid.current||!("IntersectionObserver" in window))return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  if(reduced.matches)return;
  const running=new Map<Element,Animation>();
  const observer=new IntersectionObserver(entries=>{
   let order=0;
   for(const entry of entries){

    const tile=entry.target;
    const active=running.get(tile);
    if(!entry.isIntersecting){active?.pause();continue}
    if(active){active.play();continue}
    if(tile.matches(":focus"))continue;
    const animation=tile.animate([
     {opacity:0,translate:"0 24px"},
     {opacity:1,translate:"0 0"}
    ],{duration:720,delay:order++*80,fill:"backwards",easing:"cubic-bezier(.2,.75,.25,1)"});
    animation.id="bento-entry";
    running.set(tile,animation);
    animation.onfinish=animation.oncancel=()=>{observer.unobserve(tile);running.delete(tile)};
   }
  });
  grid.current.querySelectorAll("button").forEach(tile=>observer.observe(tile));
  function stop(){
   observer.disconnect();
   running.forEach(animation=>animation.cancel());
  }
  reduced.addEventListener("change",stop);
  return ()=>{stop();reduced.removeEventListener("change",stop)};
 },[]);
 return <div className="bento" ref={grid}>
  {slides.map(({id,title},i)=>(
   <button key={id} className={i===0?"featured":""} data-photo={id}
    onFocus={e=>e.currentTarget.getAnimations().filter(a=>a.id==="bento-entry").forEach(a=>a.cancel())}
    aria-label={"Enlarge "+title} aria-haspopup="dialog" onClick={()=>launch(i)}>
    <Photo id={id} decorative/>
    <span className="bento-caption" aria-hidden="true">
     {i===0&&<span><small>01 / {String(slides.length).padStart(2,"0")}</small>{title}</span>}
     <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></span>
    </span>
   </button>
  ))}
 </div>
}
