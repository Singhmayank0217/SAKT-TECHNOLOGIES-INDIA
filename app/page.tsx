import type { Metadata } from 'next'
import { Homepage } from '@/components/frontend/homepage/homepage'
import { SiteFooter } from '@/components/frontend/layout/site-footer'
import { SiteHeader } from '@/components/frontend/layout/site-header'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'SAKT Technologies India | Product Catalogue',
  description: siteConfig.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SAKT Technologies India | Product Catalogue',
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: 'website',
    images: [{ url: '/products/strong-room-door.jpg', alt: 'Strong room door from the SAKT product range' }],
  },
}

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteConfig.name,
  url: siteConfig.url,
  telephone: siteConfig.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Building No. 412, 4th Floor, 68 Jessore Road, Bangur Avenue',
    addressLocality: 'Kolkata',
    postalCode: '700055',
    addressRegion: 'West Bengal',
    addressCountry: 'IN',
  },
}

export default function Page() {
  return (
    <>
      <SiteHeader />
      <Homepage />
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
    </>
  )
}
