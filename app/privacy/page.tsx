
export const metadata={title:"Privacy"};
export default function Privacy(){
 return <section className="wrap block detail">
  <h1>Privacy</h1>
  <p>Unfinished estimate fields are kept in this tab’s session storage. Use Clear draft to remove them. Photos are never saved in the draft. Avoid sharing private documents or recognizable people.</p>
  <p>We count phone link clicks, photo interactions and estimate actions in this tab without saving form values in those counts. Do Not Track and Global Privacy Control disable these counters.</p>
  <p>When Vercel Analytics is enabled, these actions are also reported as event names, without project details or contact information.</p>
  {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN&&<p>Cloudflare Web Analytics measures page traffic and loading performance.</p>}
  <p>GitHub Pages serves this site. Loading the map or opening a Google listing connects your browser to Google.</p>
 </section>
}
