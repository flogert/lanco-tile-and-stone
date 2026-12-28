"use client";
import {useEffect} from "react";


type EventName="phone_click"|"gallery_open"|"gallery_next"|"gallery_zoom"|"estimate_sent"|"estimate_copied"|"estimate_email";
interface VercelWindow extends Window {
 va?:(type:"event",payload:{name:EventName})=>void;
}
export function track(event:EventName){
 if(navigator.doNotTrack==="1"||("globalPrivacyControl" in navigator&&navigator.globalPrivacyControl))return;
 try{
  const key="lanco.count."+event;
  sessionStorage.setItem(key,String(Number(sessionStorage.getItem(key))+1));
 }catch{}
 // The Vercel Analytics integration supplies va when enabled by the site owner.
 try{(window as VercelWindow).va?.("event",{name:event})}catch{}
}

export default function Activity(){
 useEffect(()=>{
  const header=document.querySelector("header")!;
  const links=Array.from(header.querySelectorAll<HTMLAnchorElement>("nav a"));
  let frame=0;
  function update(){
   frame=0;
   const max=document.documentElement.scrollHeight-innerHeight;
   const pos=Math.max(0,scrollY);
   header.style.setProperty("--read",String(max>0?Math.min(1,pos/max):0));
   if(pos>110||pos<40)header.classList.toggle("compact",pos>110);
   let current:HTMLAnchorElement|undefined;
   for(const link of links){
    const section=document.querySelector(link.hash);
    if(section&&(section.getBoundingClientRect().top<=Math.max(130,innerHeight*.35)||pos>=max-2&&max>0))current=link;
   }
   for(const link of links){
    if(link===current)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
   }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function clicked(e:MouseEvent){
   if(e.target instanceof Element&&e.target.closest('a[href^="tel:"]'))track("phone_click");
  }
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle("offscreen",!entry.isIntersecting);
  });
  const resize=new ResizeObserver(queue);
  resize.observe(document.body);
  document.querySelectorAll(".hero,#reviews").forEach(el=>observer.observe(el));
  queue();
  window.addEventListener("scroll",queue,{passive:true});
  window.addEventListener("resize",queue);
  document.addEventListener("click",clicked,true);
  return ()=>{
   cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
   window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);
   document.removeEventListener("click",clicked,true);
  };
 },[]);
 return null;
}
