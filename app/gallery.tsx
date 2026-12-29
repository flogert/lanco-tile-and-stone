"use client";
import {useState,useRef,useEffect} from "react";
import Link from "next/link";
import {projects,photos,detailTitles} from "./data";
import Photo from "./photo";
import Call from "./call";
import Zoom from "./zoom";
import {track} from "./activity";
import Bento from "./mosaic";

// Reveal the responsive photo in diagonal courses without loading duplicate crops.
const delays=Array.from({length:20},(_,i)=>Math.floor(i/5)*122+(i%5)*102);
function TileScene({id,previous}:{id:string;previous:string}){
 const [finished,setFinished]=useState(false);
 const [ready,setReady]=useState(false);
 const scene=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const img=scene.current?.querySelector("img");
  if(img?.complete)img.decode().then(()=>setReady(true)).catch(()=>setFinished(true));
 },[]);
 return <div ref={scene} className="tile-scene" data-ready={ready} data-laying={ready&&!finished}
  onLoadCapture={()=>setReady(true)} onErrorCapture={()=>setFinished(true)}>
  <Photo id={id} hero/>
  {!finished&&<div className="tile-layers" data-transition={!!previous} aria-hidden="true">
   {delays.map((delay,i)=><span key={i} className="tile-piece" style={{animationDelay:delay+"ms",...(previous?{
     "--previous":"url("+JSON.stringify(previous)+")",
     "--left":-(i%5)*20+"cqw","--top":-Math.floor(i/5)*25+"cqh"
    }:{})} as React.CSSProperties}
    onAnimationEnd={()=>{if(i===delays.length-1)setFinished(true)}}/>)}
  </div>}
 </div>;
}

export function Hero(){
 const [index,set]=useState(0);
 const project=projects[index];
 const [previous,remember]=useState("");
 const [paused,pause]=useState(false);
 const frame=useRef<HTMLDivElement>(null);
 function advance(delta:number){
  const img=frame.current?.querySelector("img");
  if(img?.naturalWidth)remember(img.currentSrc);
  set(i=>(i+delta+projects.length)%projects.length);
 }
 useEffect(()=>{
  if(paused)return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const timer=window.setInterval(()=>{
   const el=frame.current;
   if(!el||motion.matches||document.hidden||document.querySelector("dialog[open]")||el.querySelector(".caption a:focus"))return;
   const box=el.getBoundingClientRect();
   if(box.bottom>0&&box.top<innerHeight&&el.querySelector("img")?.naturalWidth)advance(1);
  },6000);
  return ()=>clearInterval(timer);
 },[paused,index]);
 return <section aria-label="Featured projects" className="hero">
  <div className="intro">
   <small>LANCO Tile and Stone</small>
   <h1>Custom Tile<br/> Installation <em>in Lancaster County, PA</em></h1>
   <p>Custom showers, backsplashes and floors for homeowners. Installation labor for contractors.</p>
   <div className="hero-actions"><Call/><a href="#gallery">View projects</a></div>
  </div>
  <div className="scene" ref={frame}><TileScene previous={previous} key={project.slug} id={project.images[0]}/>
   <div className="caption"><span aria-hidden="true">0{index+1} / 0{projects.length}</span><Link aria-live="off" href={"/projects/"+project.slug+"/"}>{project.title}</Link>
    <button className="auto-toggle" aria-label={paused?"Resume featured projects":"Pause featured projects"} onClick={()=>pause(!paused)}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d={paused?"M4 2L16 9 4 16Z":"M4 2H7V16H4ZM11 2H14V16H11Z"}/></svg></button>
    <button aria-label="Previous featured project" onClick={()=>advance(-1)}>←</button><button aria-label="Next featured project" onClick={()=>advance(1)}>→</button>
   </div>
  </div>
 </section>
}

export function Gallery({slug}:{slug?:string}){
 const [direction,turn]=useState(0);
 const [idx,set]=useState(0);
 const [open,show]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 
 const toolSwipe=useRef<number[]|null>(null);
 const slides=projects.filter(p=>!slug||p.slug===slug).flatMap(p=>p.images.map((id,i)=>({id,p,title:i===0?p.title:detailTitles[id] || photos[id]})));
 const {id,p}=slides[idx];
 function step(delta:number){
  const viewer=dialog.current;
  if(viewer&&document.activeElement?.matches(".zoom-toggle")){
   viewer.querySelector<HTMLButtonElement>(".tools button")?.focus({preventScroll:true});
  }
  track("gallery_next");turn(delta);set(i=>(i+delta+slides.length)%slides.length);
 }
 function launch(index:number){
   track("gallery_open");turn(0);set(index);show(true);dialog.current?.showModal();
 }
 return <>{slug?<div className="grid project-photos">{slides.map(({id,title},i)=>
  <button key={id} aria-label={"Enlarge "+title} aria-haspopup="dialog" onClick={()=>launch(i)}><Photo id={id} hero={i===0}/></button>
 )}</div>:<section className="wrap block" id="gallery" aria-labelledby="gallery-heading">
 <div className="section-head"><small>01 / Projects</small><h2 id="gallery-heading">Selected tile work</h2></div>
 <Bento slides={slides} launch={launch}/>
 </section>}
 <dialog className="project-view" onClick={e=>{
  if(e.target!==e.currentTarget)return;
  const r=e.currentTarget.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();
 }} ref={dialog} aria-labelledby="project-title" onClose={()=>show(false)} onKeyDown={e=>{
 if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1);
 if(e.key==="+"||e.key==="="||e.key==="-"){
  if(!e.ctrlKey&&!e.metaKey)e.currentTarget.querySelector<HTMLButtonElement>(e.key==="-"?'[aria-label="Reset zoom"]':'[aria-label="Zoom in"]')?.click();
 }
 }}>
 <div className="viewer-stage"><div className="tools"
 onTouchStart={e=>{const t=e.touches[0];toolSwipe.current=e.touches.length===1?[t.clientX,t.clientY]:null}}
 onTouchCancel={()=>{toolSwipe.current=null}}
 onTouchEnd={e=>{
  const a=toolSwipe.current;toolSwipe.current=null;
  if(!a)return;
  const t=e.changedTouches[0],dx=t.clientX-a[0];
  if(Math.abs(dx)>Math.max(48,Math.abs(t.clientY-a[1])*2)){e.preventDefault();step(dx<0?1:-1)}
 }}><button onClick={()=>dialog.current?.close()} aria-label="Close viewer"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
 {slides.length>1&&<><button aria-label="Previous photo" onClick={()=>step(-1)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 5l-7 7 7 7"/></svg></button><button aria-label="Next photo" onClick={()=>step(1)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 5l7 7-7 7"/></svg></button></>}</div>
 {open&&<Zoom key={id} id={id} direction={direction} step={step}/>}</div>
 <div className="view-info"><div aria-live="polite" aria-atomic="true"><h3 id="project-title">{slides[idx].title}</h3><p>{idx+1} of {slides.length} · {photos[id]}</p></div>
 {!slug&&<Link href={"/projects/"+p.slug+"/"} onClick={()=>dialog.current?.close()}>See details</Link>}</div>
 </dialog> {open&&slides.length>1&&<div className="preload-photo" aria-hidden="true"><Photo large decorative id={slides[(idx+1)%slides.length].id}/></div>}
</>
}

export function Compare({before,after}:{before:string;after:string}){
 const [value,set]=useState(50);
 return <div><div className="compare"><Photo id={after}/><div style={{clipPath:"inset(0 "+(100-value)+"% 0 0)"}}><Photo id={before}/></div></div>
 <label>Before and after<input type="range" value={value} aria-valuetext={value+"% before"} onChange={e=>set(Number(e.target.value))}/></label></div>
}

export function Reveal(){
 useEffect(()=>{
 if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");observer.unobserve(e.target)}}));
 document.querySelectorAll(".reveal, .mosaic-piece").forEach(el=>observer.observe(el));return ()=>observer.disconnect();
 },[]);
 return null;
}
