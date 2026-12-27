"use client";
import {useEffect,useRef,useState} from "react";
import Photo from "./photo";
import {photos,base} from "./data";

type Slide={id:string;title:string};
type Wave={src:string;x:number;y:number;cols:number;rows:number;key:number};
const number=(n:number)=>String(n).padStart(2,"0");
export default function Mosaic({slides,launch}:{slides:Slide[];launch:(index:number)=>void}){
 const [index,set]=useState(0);
 const [wave,animate]=useState<Wave|null>(null);
 const frame=useRef<HTMLButtonElement>(null);
 const [layout,resize]=useState({cols:10,rows:5});
 useEffect(()=>{
  const el=frame.current;
  if(!el)return;
  const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect;
   if(!width)return;
   const cols=width<650?5:10;
   resize({cols,rows:Math.max(3,Math.round(cols*height/width))});
  });
  observer.observe(el);
  return ()=>observer.disconnect();
 },[]);
 const pointer=useRef<number[]|null>(null);
 const request=useRef(0);
 const drag=useRef(false);
 const {id,title}=slides[index];
 async function change(target:number,x=.5,y=.5){
  const key=++request.current;
  const next=(target+slides.length)%slides.length;
  if(next===index)return;
  const box=frame.current;
  if(!box)return;
  const img=box.querySelector("img");
  const preload=new Image();
  preload.src=base+"/media/"+slides[next].id+"-1600.webp";
  try{await preload.decode()}catch{return}
  if(key!==request.current||!frame.current)return;
  const {cols,rows}=layout;
  animate(img?.naturalWidth&&!matchMedia("(prefers-reduced-motion: reduce)").matches?
   {src:img.currentSrc,x,y,cols,rows,key}:null);
  set(next);
 }
 function point(e:React.MouseEvent<HTMLButtonElement>){
  const r=e.currentTarget.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
 }
 const {cols,rows}=wave??layout;
 const surface=base+"/media/"+id+"-1600.webp";
 const cells=Array.from({length:rows*cols},(_,i)=>{
  const c=i%cols,r=Math.floor(i/cols);
  const delay=wave?Math.hypot(c+.5-cols*wave.x,r+.5-rows*wave.y)*560/cols:0;
  return {c,r,delay};
 });
 const last=cells.reduce((best,v,i)=>v.delay>cells[best].delay?i:best,0);
 return <div className="shift" role="region" aria-label="Project photos" aria-roledescription="carousel">
  <div className="shift-stage">
   <button ref={frame} className="shift-main" aria-label={"Next project photo. Currently showing "+photos[id]}
    onPointerDown={e=>{drag.current=false;pointer.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerCancel={()=>{pointer.current=null}}
    onPointerUp={e=>{
     const a=pointer.current;pointer.current=null;if(!a)return;
     const dx=e.clientX-a[0];
     if(Math.abs(dx)>Math.max(35,Math.abs(e.clientY-a[1]))){
      drag.current=true;const [x,y]=point(e);void change(index+(dx<0?1:-1),x,y);
     }
    }}
    onClick={e=>{if(e.detail&&drag.current)return;const [x,y]=e.detail?point(e):[.5,.5];void change(index+1,x,y)}}
    onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const forward=e.key==="ArrowRight";void change(index+(forward?1:-1),forward?1:0)}}}>
    {/* The transition and settled photo use the same decoded source. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="shift-photo" src={base+"/media/"+id+"-1600.webp"} loading="lazy" alt="" draggable={false}/>
    <span className="shift-grid" key={wave?.key??"still"} aria-hidden="true"
     style={{gridTemplateColumns:"repeat("+cols+",1fr)",gridTemplateRows:"repeat("+rows+",1fr)",
      "--surface":"url("+JSON.stringify(surface)+")","--previous":"url("+JSON.stringify(wave?.src??surface)+")"} as React.CSSProperties}>
     {cells.map(({r,c,delay},i)=><span key={i} className={wave?"shift-piece shift-cell":"shift-piece"}
      style={{"--delay":delay+"ms","--x":-c*100/cols+"cqw","--y":-r*100/rows+"cqh"} as React.CSSProperties}
      onAnimationEnd={e=>{if(i===last&&e.animationName==="rebuild")animate(null)}}/>)}
    </span>
   </button>
   <button className="shift-open" aria-label={"Enlarge "+title} aria-haspopup="dialog" onClick={()=>launch(index)}>
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>
   </button>
  </div>
  <div className="shift-progress" aria-hidden="true"><div style={{width:(index+1)*100/slides.length+"%"}}/></div>
  <div className="shift-controls">
   <div className="shift-title" aria-live="polite" aria-atomic="true"><span>{number(index+1)} / {number(slides.length)}</span><strong>{title}</strong></div>
   <div className="shift-strip">{slides.map((s,i)=><button key={s.id} aria-label={"Show "+s.title} aria-pressed={index===i} onClick={()=>change(i,i/(slides.length-1),1)}><Photo id={s.id} decorative/></button>)}</div>
   <div className="shift-arrows"><button aria-label="Previous project photo" onClick={()=>change(index-1,0)}>←</button><button aria-label="Next project photo" onClick={()=>change(index+1,1)}>→</button></div>
  </div>
 </div>
}
