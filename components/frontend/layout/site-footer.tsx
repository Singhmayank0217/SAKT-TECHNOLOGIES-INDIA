import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { siteConfig } from '@/config/site'

export function SiteFooter() {
  return <footer className="site-footer"><div className="site-container footer-main">
    <div className="footer-brand-column"><Link href="/" className="brand brand-footer" aria-label="SAKT Technologies India home"><Image className="brand-logo" src="/brand/sakt-logo.jpg" alt="SAKT Technologies India" width={52} height={52} /><span className="brand-name">SAKT<span>TECHNOLOGIES INDIA</span></span></Link><p>Security, safety, retail infrastructure and material-handling products for commercial and institutional requirements.</p></div>
    <div className="footer-links-column"><h2>Explore</h2><Link href="/">Home</Link><Link href="/about">Company profile</Link><Link href="/products">Our products</Link><Link href="/contact">Contact us</Link></div>
    <div className="footer-links-column"><h2>Contact</h2><a href={siteConfig.phoneHref}><Phone aria-hidden="true" size={15} /> {siteConfig.phone}</a><a href={siteConfig.alternatePhoneHref}><Phone aria-hidden="true" size={15} /> {siteConfig.alternatePhone}</a><p><MapPin aria-hidden="true" size={15} /> Kolkata, West Bengal, India</p><a href={siteConfig.mapsUrl} target="_blank" rel="noreferrer">View address <ArrowUpRight aria-hidden="true" size={14} /></a></div>
    <div className="footer-cta"><p>Need help finding a product?</p><Link className="footer-quote-link" href="/contact">Talk to our team <span aria-hidden="true">→</span></Link></div>
  </div><div className="site-container footer-bottom"><span>© {new Date().getFullYear()} SAKT Technologies India</span><span>Kolkata, West Bengal, India</span></div></footer>
}
