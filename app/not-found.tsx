import Link from "next/link";
import Call from "./call";
export default function Missing(){
 return <section className="wrap block detail"><small>404 / Page not found</small>
 <h1>This page is unavailable.</h1>
 <p>Browse our tile projects or call LANCO to discuss your plans.</p>
 <div className="missing-actions"><Link className="button" href="/">Back home</Link><Link href="/#gallery">View projects</Link><Call/></div></section>
}
