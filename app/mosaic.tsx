"use client";
import Photo from "./photo";

type Slide={id:string;title:string};
export default function Bento({slides,launch}:{slides:Slide[];launch:(index:number)=>void}){
 return <div className="bento">
  {slides.map(({id,title},i)=>(
   <button key={id} className={i===0?"featured":""} data-photo={id}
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
