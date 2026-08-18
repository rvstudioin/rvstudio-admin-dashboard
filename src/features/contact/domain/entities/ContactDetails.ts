export type ContactDetailsStatus = 'draft' | 'published'

export type ContactEmail = { id: string; label: string; address: string; order: number }
export type ContactPhone = { id: string; label: string; number: string; whatsapp: boolean; order: number }
export type ContactAddress = { id: string; label: string; line1: string; line2?: string; city: string; state?: string; postalCode?: string; country: string; mapUrl?: string; order: number }
export type ContactSocialLink = { id: string; platform: string; label: string; url: string; order: number }

export type ContactDetails = {
  id: string
  businessName: string
  tagline?: string
  emails: ContactEmail[]
  phones: ContactPhone[]
  addresses: ContactAddress[]
  socialLinks: ContactSocialLink[]
  hours?: string
  status: ContactDetailsStatus
  updatedAt: string
}

export type ContactDetailsDraft = Omit<ContactDetails, 'id' | 'updatedAt'>

export const contactDetailsId = 'contact-details'

export const defaultContactDetails: ContactDetails = {
  id: contactDetailsId,
  businessName: 'RV Studio',
  tagline: 'Photography for people and brands',
  emails: [{ id: 'email-primary', label: 'Studio', address: 'rvstudioin@gmail.com', order: 1 }],
  phones: [{ id: 'phone-primary', label: 'Studio', number: '+91 00000 00000', whatsapp: true, order: 1 }],
  addresses: [{ id: 'address-primary', label: 'Studio', line1: 'Studio address line 1', city: 'Ahmedabad', state: 'Gujarat', country: 'India', order: 1 }],
  socialLinks: [{ id: 'social-instagram', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/', order: 1 }],
  hours: 'Mon-Sat, 10:00-19:00',
  status: 'draft',
  updatedAt: '2026-08-15T00:00:00.000Z',
}

/** Rejects malformed emails and URLs before contact details are saved. */
export function validateContactDetails(details: ContactDetailsDraft): void {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  for (const email of details.emails) if (!emailPattern.test(email.address.trim())) throw new Error(`Email address is invalid for "${email.label || email.address}"`)
  for (const link of details.socialLinks) {
    try { new URL(link.url) } catch { throw new Error(`Social link URL is invalid for "${link.label || link.platform}"`) }
  }
  for (const address of details.addresses) if (address.mapUrl) {
    try { new URL(address.mapUrl) } catch { throw new Error(`Map URL is invalid for "${address.label || address.city}"`) }
  }
}
