import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Building2, ChevronRight, Flame, ShieldCheck, ShoppingBasket } from 'lucide-react'
import { ProductImage } from '@/components/frontend/products/product-image'
import { getAllCategories, getFeaturedProducts } from '@/lib/catalogue'
import { productImage } from '@/lib/product-image'

const originalCategoryNames = [
  'Safe Locker', 'Strong Room Door', 'RF Deactivator', 'Locker Cabinet', 'Metal Detector', 'Plastic Dustbin',
  'Plastic Pallet And Crate', 'Security Tags', 'Fire Extinguisher', 'Shopping Trolley', 'Smoke Detector',
  'Stainless Steel Trolley', 'Plastic Basket', 'Stainless Steel Dustbin', 'Digital Signage', 'EAS System',
  'Walk Through Detector', 'Tag Detacher',
]

const categoryDescriptions: Record<string, string> = {
  'Safe Locker': 'Security safes and lockers for commercial and institutional spaces.',
  'Strong Room Door': 'Strong room doors for secure spaces and protected environments.',
  'RF Deactivator': 'Retail RF deactivation equipment for checkout counters.',
  'Locker Cabinet': 'Locker cabinets for organised storage in business environments.',
  'Metal Detector': 'Hand-held detectors for security screening requirements.',
  'Plastic Dustbin': 'Practical plastic bins for everyday waste collection.',
  'Plastic Pallet And Crate': 'Reusable pallets and crates for storage and handling.',
  'Security Tags': 'Retail security tags for merchandise protection.',
  'Fire Extinguisher': 'Fire extinguishers for workplace safety needs.',
  'Shopping Trolley': 'Shopping trolleys for supermarkets and retail stores.',
  'Smoke Detector': 'Smoke detection products for safety installations.',
  'Stainless Steel Trolley': 'Stainless steel trolleys for commercial use.',
  'Plastic Basket': 'Hand baskets for customer shopping journeys.',
  'Stainless Steel Dustbin': 'Stainless steel bins for commercial interiors.',
  'Digital Signage': 'Stands and equipment for digital displays.',
  'EAS System': 'Electronic article surveillance systems for retail.',
  'Walk Through Detector': 'Walk-through screening equipment for controlled entry.',
  'Tag Detacher': 'Retail tag detachers for point-of-sale use.',
}

const categoryImages: Record<string, string> = {
  'Safe Locker': '/products/security-safe.jpg',
  'Strong Room Door': '/products/strong-room-door.jpg',
  'RF Deactivator': '/products/rf-deactivator.jpg',
  'Locker Cabinet': '/products/security-safe.jpg',
  'Metal Detector': '/products/metal-detector.jpg',
  'Plastic Dustbin': '/products/dustbin-120l.jpg',
  'Plastic Pallet And Crate': '/products/plastic-crate.jpg',
  'Security Tags': '/products/rf-hard-tag.jpg',
  'Fire Extinguisher': '/products/fire-extinguisher.jpg',
  'Shopping Trolley': '/products/shopping-trolley.jpg',
  'Smoke Detector': '/products/fire-extinguisher.jpg',
  'Stainless Steel Trolley': '/products/shopping-trolley.jpg',
  'Plastic Basket': '/products/plastic-basket.jpg',
  'Stainless Steel Dustbin': '/products/dustbin-120l.jpg',
  'Digital Signage': '/products/eas-system.jpg',
  'EAS System': '/products/eas-system.jpg',
  'Walk Through Detector': '/products/walk-through-detector.jpg',
  'Tag Detacher': '/products/rf-hard-detacher-tag.jpg',
}

export async function Homepage() {
  const [categories, featured] = await Promise.all([getAllCategories(), getFeaturedProducts(8)])
  const categoryByName = new Map(categories.map((category) => [category.name, category]))

  return (
    <main id="home">
      <section className="catalogue-hero" aria-labelledby="hero-title">
        <div className="catalogue-hero-image">
          <Image src="/products/strong-room-door.jpg" alt="Strong room door from the SAKT security product range" fill priority sizes="(max-width: 760px) 100vw, 50vw" />
        </div>
        <div className="site-container catalogue-hero-content">
          <p className="eyebrow hero-eyebrow"><span /> SECURITY · SAFETY · RETAIL · MATERIAL HANDLING</p>
          <h1 id="hero-title">Quality products.<br /><em>Reliable solutions.</em></h1>
          <p className="hero-description">Explore dependable security, safety, retail and material-handling products from SAKT Technologies India.</p>
          <div className="hero-actions">
            <Link className="button button-orange" href="/products">Explore products <ArrowRight aria-hidden="true" size={17} /></Link>
            <a className="button button-outline-light" href="#contact">Send an enquiry <ArrowRight aria-hidden="true" size={17} /></a>
          </div>
          <div className="hero-location"><span className="location-line" /> Kolkata, West Bengal, India <span className="location-dot">·</span> Established 2017</div>
        </div>
        <div className="hero-product-label"><span>SAKT PRODUCT RANGE</span><strong>Security &amp; retail essentials</strong></div>
      </section>

      <section className="catalogue-intro section-pad" id="intro">
        <div className="site-container catalogue-intro-grid">
          <div className="intro-label"><p className="eyebrow">SAKT TECHNOLOGIES INDIA</p><span>Kolkata · Since 2017</span></div>
          <div><h2>Your trusted partner for industrial, security &amp; retail products.</h2><div className="intro-copy-row"><p>SAKT Technologies India is a Kolkata-based manufacturer, supplier, trader and service provider. Explore products for security, retail infrastructure, safety and material handling, then speak directly with our team about your requirements.</p><a className="text-link" href="#categories">Browse product categories <ArrowRight aria-hidden="true" size={16} /></a></div></div>
        </div>
      </section>

      <section className="catalogue-categories section-pad" id="categories" aria-labelledby="categories-title">
        <div className="site-container">
          <div className="section-heading-row"><div><p className="eyebrow">THE SAKT PRODUCT RANGE</p><h2 id="categories-title">Find the right product<br /><em>for your business.</em></h2></div><p className="section-heading-aside">Browse all original SAKT product categories. Product specifications and availability are confirmed by our team.</p></div>
          <div className="product-category-grid">
            {originalCategoryNames.map((name) => {
              const category = categoryByName.get(name)
              const image = category?.image_url || categoryImages[name]
              const description = categoryDescriptions[name] || category?.description
              return <Link className="product-category-card" href={category ? `/products?category=${category.slug}` : '/products'} key={name}>
                <div className="category-card-image"><ProductImage src={image} alt={name} fill sizes="(max-width: 760px) 48vw, (max-width: 1100px) 31vw, 20vw" /></div>
                <div className="category-card-copy"><div><h3>{name}</h3><p>{description}</p></div><span className="category-card-arrow" aria-hidden="true"><ArrowRight size={17} /></span></div>
              </Link>
            })}
          </div>
          <div className="catalogue-all-link"><p>Explore the complete SAKT catalogue and product range.</p><Link className="text-link" href="/products">View all products <ArrowRight aria-hidden="true" size={16} /></Link></div>
        </div>
      </section>

      <section className="featured-products-section section-pad" id="featured" aria-labelledby="featured-title">
        <div className="site-container">
          <div className="section-heading-row"><div><p className="eyebrow">SELECTED FROM OUR CATALOGUE</p><h2 id="featured-title">Featured <em>products.</em></h2></div><Link className="text-link" href="/products">View complete catalogue <ArrowRight aria-hidden="true" size={16} /></Link></div>
          {featured.length > 0 ? <div className="featured-product-grid">{featured.map((product) => <article className="featured-product-card" key={product.id}>
            <Link className="featured-product-image" href={`/products/${product.slug}`}><ProductImage src={productImage(product)} alt={product.name} fill sizes="(max-width: 760px) 48vw, 25vw" /></Link>
            <div className="featured-product-copy"><p className="featured-product-category">{categories.find((category) => category.id === product.category_id)?.name ?? 'SAKT product'}</p><h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><p>{product.short_description}</p><div className="product-card-actions"><Link href={`/products/${product.slug}`}>View details <ChevronRight aria-hidden="true" size={15} /></Link><a href={`https://wa.me/917315121916?text=${encodeURIComponent(`Hello, I would like to enquire about ${product.name}.`)}`} target="_blank" rel="noreferrer">Enquire <ArrowRight aria-hidden="true" size={15} /></a></div></div>
          </article>)}</div> : <div className="catalogue-empty"><p>Our product catalogue is being updated. Contact the SAKT team for product information.</p><a className="button button-navy" href="#contact">Contact our team <ArrowRight aria-hidden="true" size={16} /></a></div>}
        </div>
      </section>

      <section className="company-proof-section section-pad" id="about">
        <div className="site-container company-proof-grid"><div className="company-proof-photo"><Image src="/products/security-safe.jpg" alt="Security safe from the SAKT product range" fill sizes="(max-width: 760px) 100vw, 47vw" /></div><div className="company-proof-copy"><p className="eyebrow">ABOUT SAKT</p><h2>Product knowledge.<br /><em>Personal service.</em></h2><p>Established in Kolkata in 2017, SAKT Technologies India serves business requirements across security, industrial utility, retail infrastructure, safety and material handling.</p><p>From safe lockers and fire safety products to retail security systems, trolleys, crates and bins, our team helps buyers find the products that fit their requirements.</p><div className="proof-points"><span><BadgeCheck aria-hidden="true" /> Established in 2017</span><span><Building2 aria-hidden="true" /> Based in Kolkata, India</span><span><ShieldCheck aria-hidden="true" /> Broad product expertise</span></div><a className="text-link" href="#contact">Talk with our team <ArrowRight aria-hidden="true" size={16} /></a></div></div>
      </section>

      <section className="buyer-support-section section-pad"><div className="site-container buyer-support-grid"><div><p className="eyebrow">HERE TO HELP YOU FIND THE RIGHT PRODUCT</p><h2>One conversation can get your enquiry <em>moving.</em></h2></div><div className="buyer-support-copy"><p>Share the product or application you have in mind. The SAKT team can confirm product details, specifications and current availability directly with you.</p><a className="button button-orange" href="#contact">Request an enquiry <ArrowRight aria-hidden="true" size={17} /></a></div></div></section>

      <section className="quote-section" id="contact"><div className="site-container quote-inner"><div><p className="eyebrow">LET’S TALK ABOUT YOUR REQUIREMENT</p><h2>Looking for the right product<br />for your <em>business?</em></h2></div><div className="quote-contact"><p>Connect with the SAKT team to discuss products, requirements and availability.</p><a className="button button-orange" href="tel:+919163183360">Call +91 91631 83360 <ArrowRight aria-hidden="true" size={17} /></a><a className="quote-secondary" href="tel:+917315121916">Call +91 73151 21916 <ShoppingBasket aria-hidden="true" size={15} /></a><a className="quote-secondary" href="https://wa.me/917315121916" target="_blank" rel="noreferrer">WhatsApp our team <Flame aria-hidden="true" size={15} /></a></div></div></section>
    </main>
  )
}
