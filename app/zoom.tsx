"use client";
import {useRef,useState} from "react";
import Photo from "./photo";
import {track} from "./activity";

type Point={x:number;y:number};
const origin={x:0,y:0,scale:1};
export default function Zoom({id,direction,step}:{id:string;direction:number;step:(delta:number)=>void}){
 const [view,render]=useState(origin);
 const camera=useRef(origin);
 const frame=useRef<HTMLDivElement>(null);
 const fingers=useRef(new Map<number,Point>());
 const swipe=useRef<Point|null>(null);
 function apply(scale:number,x:number,y:number){
  const el=frame.current!;
  const limit=(n:number,size:number)=>Math.max(-size*(scale-1)/2,Math.min(size*(scale-1)/2,n));
  if(camera.current.scale===1&&scale>1)track("gallery_zoom");
  camera.current={scale,x:limit(x,el.clientWidth),y:limit(y,el.clientHeight)};
  render(camera.current);
 }
 function zoom(scale:number,at?:Point){
  const box=frame.current!.getBoundingClientRect();
  const x=at?at.x-box.left-box.width/2:0,y=at?at.y-box.top-box.height/2:0;
  const v=camera.current;
  scale=Math.min(4,Math.max(1,scale));
  apply(scale,x-(x-v.x)*scale/v.scale,y-(y-v.y)*scale/v.scale);
 }
 return <>
 <button className="zoom-toggle" aria-label={view.scale>1?"Reset zoom":"Zoom in"} onClick={()=>zoom(view.scale>1?1:2)}>{view.scale>1?"−":"+"}</button>
 <div ref={frame} className="full zoom-frame" data-direction={direction} data-zoom={view.scale>1}
  onDoubleClick={e=>zoom(view.scale>1?1:2.25,{x:e.clientX,y:e.clientY})}
  onDragStart={e=>e.preventDefault()}
  onPointerDown={e=>{
   if(e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   const point={x:e.clientX,y:e.clientY};
   fingers.current.set(e.pointerId,point);
   swipe.current=fingers.current.size===1&&camera.current.scale===1?point:null;
  }}
  onPointerMove={e=>{
   const points=fingers.current,old=points.get(e.pointerId);
   if(!old)return;
   const x=e.clientX,y=e.clientY,v=camera.current;
   points.set(e.pointerId,{x,y});
   if(points.size===2){
    const other=Array.from(points.entries()).find(([key])=>key!==e.pointerId)![1];
    const distance=Math.max(1,Math.hypot(old.x-other.x,old.y-other.y));
    zoom(v.scale*Math.hypot(x-other.x,y-other.y)/distance,other);
   }else if(v.scale>1)apply(v.scale,v.x+x-old.x,v.y+y-old.y);
  }}
  onPointerCancel={()=>{fingers.current.clear();swipe.current=null}}
  onPointerUp={e=>{
   fingers.current.delete(e.pointerId);
   const a=swipe.current;swipe.current=null;
   if(!a||camera.current.scale!==1)return;
   const dx=e.clientX-a.x;
   if(Math.abs(dx)>Math.max(48,Math.abs(e.clientY-a.y)*2))step(dx<0?1:-1);
  }}>
  <div style={{height:"100%",transform:"translate("+view.x+"px,"+view.y+"px) scale("+view.scale+")"}}>
   <Photo id={id} large/>
  </div>
 </div></>
}
