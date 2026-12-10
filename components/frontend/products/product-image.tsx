'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'
import { PRODUCT_IMAGE_FALLBACK } from '@/lib/product-image'

/** next/image that swaps to the neutral fallback tile if the file is missing, instead of a broken image. */
export function ProductImage({ src, ...props }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps['src'] | null>(null)
  return <Image {...props} src={failedSrc === src ? PRODUCT_IMAGE_FALLBACK : src} onError={() => setFailedSrc(src)} />
}
