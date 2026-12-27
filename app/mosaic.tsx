"use client";
import {useRef,useState} from "react";
import {flushSync} from "react-dom";
import Photo from "./photo";

type Slide={id:string;title:string};
export default function Bento({slides,launch}:{slides:Slide[];launch:(index:number)=>void}){
 const [active,setActive]=useState(0);
 const grid=useRef<HTMLDivElement>(null);
 function select(index:number){
  const root=grid.current;
  if(!root)return;
  const tiles=Array.from(root.querySelectorAll("button"));
  const before=tiles.map(tile=>tile.getBoundingClientRect());
  tiles.forEach(tile=>tile.getAnimations().forEach(a=>a.cancel()));
  flushSync(()=>setActive(index));
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const after=tiles.map(tile=>tile.getBoundingClientRect());
  if(!reduced)tiles.forEach((tile,i)=>{
   const from=before[i],to=after[i];
   // Animate the clipping frame so the photo keeps its natural proportions.
   tile.animate([
    {transform:"translate("+(from.x-to.x)+"px,"+(from.y-to.y)+"px)",width:from.width+"px",height:from.height+"px"},
    {transform:"none",width:to.width+"px",height:to.height+"px"}
   ],{duration:700,easing:"cubic-bezier(.22,.76,.19,1)"});
  });
  const feature=root.querySelector<HTMLButtonElement>(".featured");
  feature?.focus({preventScroll:true});
  if(feature && feature.getBoundingClientRect().top<80)
   root.scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
 }
 return <div className="bento" ref={grid}>
  {slides.map((_,slot)=>{
   const i=(active+slot)%slides.length;
   const {id,title}=slides[i];
   return <button key={id} className={slot===0?"featured":""} data-photo={id}
    aria-label={(slot===0?"Enlarge ":"Show ")+title} aria-haspopup={slot===0?"dialog":undefined}
    onClick={()=>slot===0?launch(i):select(i)}>
    <Photo id={id} decorative/>
    {slot===0&&<span className="bento-caption"><span><small>{String(i+1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</small>{title}</span><span aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></span></span>}
   </button>
  })}
 </div>
}
