import Activity from "./activity";
import Call from "./call";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import "@fontsource-variable/outfit/index.css";
import "./globals.css";
import {brand,site,base,contact,businessProfile} from "./data";
export const metadata:Metadata={metadataBase:new URL(site),title:{default:"Tile Labor & Residential Tile Installation | Lancaster PA | "+brand,template:"%s | "+brand},description:"LANCO Tile and Stone provides tile installation labor for contractors and custom showers, floors and backsplashes for homeowners in Lancaster County, PA. Call 610-914-7971.",icons:{icon:base+"/media/icon.png"},openGraph:{images:[site+"/media/skylight-960.webp"]},verification:{google:process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION}};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body id="top">
 <a className="skip" href="#main">Skip to content</a>
 <header><div className="wrap nav"><a href="#top" aria-label={brand+" — Back to top"}><Image priority width={92} height={84} className="logo" src={base+"/media/logo.webp"} alt={brand}/></a>
 <nav aria-label="Main"><Link href="/#gallery">Projects</Link><a href={base+"/#reviews"}>Reviews</a><Link href="/#contact">Contact</Link></nav>
 <Call/></div></header>
 <main id="main"><Activity analytics={process.env.VERCEL_ENV==="production"}/>{children}</main>
 {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN&&<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({token:process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN})}/>}
 <footer><div className="wrap footer-content">
 <div className="footer-brand">
 <a href="#top" aria-label="Back to top">
 <Image width={72} height={72} src={base+"/media/logo.webp"} alt=""/>
 </a>
 <div><strong>{brand.toUpperCase()}</strong><p>Lancaster County, Pennsylvania</p></div>
 </div>
 <nav aria-label="Footer"><Link href="/#gallery">Projects</Link><a href={base+"/#reviews"}>Reviews</a><Link href="/#contact">Contact</Link></nav>
 <Call/>
 </div>
 <div className="wrap footer-credit">
 <span>© {new Date().getFullYear()} {brand.toUpperCase()}</span>
 <a href="https://flogertbardhi.com/" target="_blank" rel="noopener noreferrer">Made by Flogert Bardhi</a>
 </div></footer>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"HomeAndConstructionBusiness",name:brand,sameAs:[businessProfile],url:site+"/",logo:site+"/media/logo.webp",telephone:contact.phone,makesOffer:[["Tile installation labor","Contractors"],["Residential tile installation","Homeowners"]].map(([serviceType,audienceType])=>({"@type":"Offer",itemOffered:{"@type":"Service",serviceType,audience:{"@type":"Audience",audienceType},areaServed:"Lancaster County, PA"}})),email:contact.email,areaServed:"Lancaster County, Pennsylvania"})}}/>
 </body></html>
}
