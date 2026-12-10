'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronDown, Menu, Phone, X } from 'lucide-react'

const categoryLinks = [
  'Safe Locker', 'Strong Room Door', 'RF Deactivator', 'Locker Cabinet', 'Metal Detector', 'Plastic Dustbin',
  'Plastic Pallet And Crate', 'Security Tags', 'Fire Extinguisher', 'Shopping Trolley', 'Smoke Detector',
  'Stainless Steel Trolley', 'Plastic Basket', 'Stainless Steel Dustbin', 'Digital Signage', 'EAS System',
  'Walk Through Detector', 'Tag Detacher',
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const closeMenus = () => { setProductsOpen(false); setMenuOpen(false) }

  return <>
    <div className="topbar"><div className="site-container topbar-inner"><span>Kolkata, West Bengal, India</span><span className="topbar-phones"><a href="tel:+919163183360" className="topbar-phone"><Phone aria-hidden="true" size={14} /><span>+91 91631 83360</span></a><a href="tel:+917315121916" className="topbar-phone topbar-number">07315121916</a></span></div></div>
    <header className="site-header"><div className="site-container header-inner">
      <Link href="/" className="brand" aria-label="SAKT Technologies India home"><Image className="brand-logo" src="/brand/sakt-logo.jpg" alt="SAKT Technologies India" width={52} height={52} priority /><span className="brand-name">SAKT<span>TECHNOLOGIES INDIA</span></span></Link>
      <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <Link className="nav-link" href="/" onClick={closeMenus}>Home</Link>
        <div className="products-nav"><button className="nav-link products-trigger" type="button" aria-expanded={productsOpen} aria-controls="products-menu" onClick={() => setProductsOpen((open) => !open)}>Our products <ChevronDown aria-hidden="true" size={15} /></button>
          {productsOpen && <div id="products-menu" className="products-menu"><p className="menu-eyebrow">Browse product categories</p><div className="products-menu-grid">{categoryLinks.map((item) => <Link key={item} href={`/products?category=${encodeURIComponent(item.toLowerCase().replaceAll(' ', '-'))}`} onClick={closeMenus}>{item}</Link>)}</div><Link className="menu-all-link" href="/products" onClick={closeMenus}>View all products <span aria-hidden="true">→</span></Link></div>}
        </div>
        <Link className="nav-link" href="/about" onClick={closeMenus}>Company profile</Link>
        <Link className="nav-link" href="/contact" onClick={closeMenus}>Contact us</Link>
        <Link className="button button-orange header-quote" href="/contact" onClick={closeMenus}>Request an enquiry <span aria-hidden="true">→</span></Link>
      </nav>
    </div></header>
  </>
}
