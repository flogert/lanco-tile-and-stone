"use client";
import {useEffect,useState,useRef} from "react";
import {contact,projects} from "./data";
import {track} from "./activity";
import Call from "./call";

export default function Estimate(){
 const [project,setProject]=useState("");
 const [status,message]=useState("");
 const [busy,setBusy]=useState(false);
 const ref=useRef<HTMLFormElement>(null);
 const [role,setRole]=useState("Homeowner");
 const [deadline,setDeadline]=useState("");
 const [map,setMap]=useState(false);
 const [saved,mark]=useState("");
 const key="lanco.estimate.v1";
 function reset(){
  ref.current?.reset();setProject("");setRole("Homeowner");setDeadline("");mark("");
  try{sessionStorage.removeItem(key)}catch{}
 }
 function save(form:HTMLFormElement){
  try{
   const fields=Object.fromEntries(Array.from(new FormData(form)).filter(([,v])=>typeof v==="string"));
   sessionStorage.setItem(key,JSON.stringify(fields));mark("Draft saved in this tab.");
  }catch{mark("Draft storage unavailable.")}
 }
 useEffect(()=>{
  const form=ref.current!;
  function sync(){
   const slug=new URLSearchParams(location.search).get("project");
   const selected=projects.find(x=>x.slug===slug);
   if(selected)setProject(selected.title);
  }
  try{
   const raw=sessionStorage.getItem(key);
   if(raw){
    const draft=JSON.parse(raw);
    for(const control of Array.from(form.elements)){
     if((control instanceof HTMLInputElement||control instanceof HTMLTextAreaElement)&&control.type!=="file"&&typeof draft[control.name]==="string")
      control.value=draft[control.name];
    }
    setDeadline(draft["Bid deadline"]||"");
    setProject(draft.Project||"");setRole(draft.Inquiry==="Contractor"?"Contractor":"Homeowner");
    mark("Draft restored.");
   }
  }catch{}
  sync();
  window.addEventListener("popstate",sync);
  return()=>window.removeEventListener("popstate",sync);
 },[]);
 const endpoint=contact.endpoint?.startsWith("https://")?contact.endpoint:"";
 return <section className="estimate" id="contact" aria-labelledby="estimate-heading"><div className="wrap grid">
 <div><small>03 / Contact LANCO</small><h2 id="estimate-heading">Tell us about your project</h2>
 <p>Call to discuss a home renovation or a contractor bid. If you have measurements, a tile selection or a start date in mind, have those handy.</p>
 <Call/>
 {contact.email&&<a href={"mailto:"+contact.email}>{contact.email}</a>}
 </div>
 <form ref={ref} onChange={e=>save(e.currentTarget)} aria-label="Project inquiry" onSubmit={async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const data=new FormData(form);
  const text=Array.from(data.entries()).filter(([,v])=>typeof v==="string"&&v).map(([k,v])=>k+": "+v).join("\n");
  message("");
  setBusy(true);
  try{
   if(endpoint){
    const response=await fetch(endpoint,{method:"POST",body:data,headers:{Accept:"application/json"}});
    if(!response.ok)throw Error();
    message("Thank you. Your project inquiry was submitted.");
    track("estimate_sent");reset();
   }else if(contact.email){
    track("estimate_email");location.href="mailto:"+contact.email+"?subject=Tile%20project%20inquiry&body="+encodeURIComponent(text);
    message("Send the draft in your email app. You can also call 610-914-7971.");
   }else{
    await navigator.clipboard.writeText(text);track("estimate_copied");
    message("Project details copied. Call 610-914-7971 to discuss them with LANCO.");
   }
  }catch{message(endpoint?"Unable to submit. Please call 610-914-7971.":"Please call 610-914-7971 to share your project details.")}
  finally{setBusy(false)}
 }}>
 <label>Inquiry type<select name="Inquiry" value={role} onChange={e=>setRole(e.target.value)}>
 <option value="Homeowner">Homeowner · Tile installation</option>
 <option value="Contractor">Contractor · Installation labor</option>
 </select></label>
 {role==="Contractor"&&<label>Bid deadline (optional)<input name="Bid deadline" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)}/></label>}
 {(endpoint||contact.email)&&<><label>Your name<input name="Name" autoComplete="name" maxLength={100} required/></label>
 <label>Phone number<input name="Phone" autoComplete="tel" type="tel" maxLength={32} required/></label>
 <label>Email (optional)<input name="Email" autoComplete="email" type="email" maxLength={200}/></label></>}
 <label>Project town<input name="Town" required autoComplete="address-level2" maxLength={100}/></label>
 <label>Project type<input name="Project" value={project} onChange={e=>setProject(e.target.value)} maxLength={150} required placeholder={role==="Contractor"?"Tile labor for a new build":"Shower remodel"}/></label>
 <label>Project details<textarea name="Plans" required rows={4} maxLength={1000} placeholder={role==="Contractor"?"Square footage, site readiness and crew dates":"Approximate size, materials and timing"}/></label>
 {endpoint?<label>Optional project photo<input name="photos" type="file" accept="image/jpeg,image/png,image/webp"/></label>:<p>{contact.email?"Your email app will open with a draft. Attach any photos before sending.":"Prepare notes for your call. Copying saves them to your clipboard and does not send an inquiry."}</p>}
 <button disabled={busy} className="button">{busy?"Working…":endpoint?"Send project inquiry":contact.email?"Open email draft":"Copy project details"}</button>
 <div className="draft-row"><span>{saved||"Drafts stay in this tab. Photos are not saved."}</span>
 <button type="button" onClick={()=>{reset();message("Draft cleared.")}}>Clear draft</button></div>
 <p role="status">{status}</p>
 </form>
 <div className="area-map">
 <h3>Lancaster County, PA</h3>
 <p>Check your project location on Google Maps. Call to confirm availability in your town.</p>
 <button type="button" aria-expanded={map} onClick={()=>setMap(!map)}>{map?"Hide map":"Load service area map"}</button>
 {map&&<iframe title="Lancaster County, Pennsylvania service area" src="https://maps.google.com/maps?q=Lancaster%20County%2C%20Pennsylvania&z=9&output=embed" referrerPolicy="no-referrer-when-downgrade" />}
 <a href="https://www.google.com/maps/search/?api=1&query=Lancaster+County+Pennsylvania">Open in Google Maps</a>
 </div>
</div></section>
}
