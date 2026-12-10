import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { ContactEnquiryForm } from '@/components/frontend/forms/contact-enquiry-form'
import { SiteFooter } from '@/components/frontend/layout/site-footer'
import { SiteHeader } from '@/components/frontend/layout/site-header'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = { title: 'Contact Us', description: 'Contact SAKT Technologies India in Kolkata for product enquiries and availability.' }

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams
  return <><SiteHeader /><main className="inner-page contact-page"><div className="site-container"><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Contact</span></nav><div className="contact-page-grid"><section className="contact-page-intro"><p className="eyebrow">CONTACT SAKT TECHNOLOGIES INDIA</p><h1>Let’s find the right product <em>for you.</em></h1><p>Tell us what you are looking for. Connect with our Kolkata team to discuss products, requirements and current availability.</p><div className="contact-details"><h2>Get in touch</h2><a href={siteConfig.phoneHref}><span className="contact-icon"><Phone aria-hidden="true" /></span><span><small>SAKT TECHNOLOGIES INDIA</small><strong>{siteConfig.phone}</strong></span><ArrowUpRight aria-hidden="true" className="contact-link-icon" /></a><a href={siteConfig.alternatePhoneHref}><span className="contact-icon"><Phone aria-hidden="true" /></span><span><small>DIRECT ENQUIRIES</small><strong>{siteConfig.alternatePhone}</strong></span><ArrowUpRight aria-hidden="true" className="contact-link-icon" /></a><div className="contact-address"><span className="contact-icon"><MapPin aria-hidden="true" /></span><span><small>OFFICE</small><strong>{siteConfig.address}</strong><a className="map-link" href={siteConfig.mapsUrl} target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight aria-hidden="true" size={14} /></a></span></div></div></section><ContactEnquiryForm defaultProduct={typeof product === 'string' ? product.slice(0, 120) : ''} /></div></div></main><SiteFooter /></>
}
