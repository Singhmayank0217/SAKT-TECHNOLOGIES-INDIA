'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'

export function ContactEnquiryForm({ defaultProduct = '' }: { defaultProduct?: string }) {
  const [fallbackUrl, setFallbackUrl] = useState('')
  const [notice, setNotice] = useState('')

  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const product = String(formData.get('product') ?? '').trim()
    const message = String(formData.get('message') ?? '').trim()
    const text = ['Product enquiry for SAKT Technologies India', `Name: ${name}`, `Phone: ${phone}`, product && `Product: ${product}`, `Message: ${message}`].filter(Boolean).join('\n')
    const url = `https://wa.me/917315121916?text=${encodeURIComponent(text)}`
    const opened = window.open(url, '_blank')
    if (opened) {
      opened.opener = null
      setNotice('WhatsApp opened with your enquiry ready to send.')
      setFallbackUrl('')
    } else {
      setNotice('Your enquiry is ready. Open WhatsApp to continue.')
      setFallbackUrl(url)
    }
  }

  return <form className="contact-enquiry-form" onSubmit={submitEnquiry}>
    <p className="eyebrow">PRODUCT ENQUIRY</p><h2>How can we help?</h2><p className="form-intro">Share your requirement and continue the conversation with our team on WhatsApp.</p>
    <label>Your name<input name="name" autoComplete="name" maxLength={80} required /></label>
    <label>Phone number<input name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+() -]{8,20}" maxLength={20} required /></label>
    <label>Product of interest <span className="optional-label">(optional)</span><input name="product" maxLength={120} defaultValue={defaultProduct} /></label>
    <label>How can we help?<textarea name="message" rows={4} maxLength={1200} required /></label>
    <button className="button button-orange" type="submit">Continue to WhatsApp <ArrowUpRight aria-hidden="true" size={16} /></button>
    {notice && <p className="form-notice" role="status"><Check aria-hidden="true" size={16} />{notice}{fallbackUrl && <a href={fallbackUrl} target="_blank" rel="noreferrer">Open WhatsApp</a>}</p>}
    <p className="form-privacy-note">Your message is sent to WhatsApp only after you choose to send it there.</p>
  </form>
}
