'use client'

import { useState } from 'react'
import { ProductImage } from '@/components/frontend/products/product-image'

type GalleryImage = { image_url: string; alt_text: string | null }

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0)
  const current = images[active] ?? images[0]

  return <div className="product-detail-media">
    <div className="product-detail-image"><ProductImage src={current.image_url} alt={current.alt_text || name} fill preload loading="eager" sizes="(max-width: 760px) 100vw, 55vw" /></div>
    {images.length > 1 && <div className="product-gallery-thumbs" role="list" aria-label={`${name} images`}>
      {images.map((image, index) => <button key={image.image_url} type="button" role="listitem" className={index === active ? 'is-active' : undefined} aria-label={`Show image ${index + 1} of ${images.length}`} aria-pressed={index === active} onClick={() => setActive(index)}>
        <ProductImage src={image.image_url} alt="" fill sizes="80px" />
      </button>)}
    </div>}
  </div>
}
