export type TestimonialStatus = 'draft' | 'published' | 'archived'

export type Testimonial = {
  id: string
  name: string
  role: string
  quote: string
  projectId?: string
  portraitMediaId?: string
  sourceLabel?: string
  sourceUrl?: string
  rating?: number
  featured: boolean
  order: number
  status: TestimonialStatus
  updatedAt: string
}

export type TestimonialDraft = Omit<Testimonial, 'id' | 'updatedAt'>
