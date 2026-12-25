import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Droplet } from "lucide-react";

export default function NotFound(){
  return <main className="container inner-page error-page">
    <Link href="/" className="brand"><Image src="/images/brand-mark.png" alt="" width={38} height={38}/><span>Red<span className="brand-accent">Relay</span></span></Link>
    <div className="empty"><div className="empty-icon"><Droplet size={34}/></div><h1>Page not found</h1><p>The page you are looking for is unavailable or may have moved.</p><Link className="d-btn button button-primary" href="/"><ArrowLeft size={17}/> Back to home</Link></div>
  </main>;
}
