export type CarouselStatus = 'draft' | 'published' | 'archived'
export type CarouselAlignment = 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
export type CarouselSource = { type: 'media'; mediaId: string } | { type: 'external'; url: string }

export type Carousel = {
  id: string
  name: string
  slug: string
  title: string
  subtitle?: string
  keyword?: string
  description?: string
  source: CarouselSource
  overlayAlignment: CarouselAlignment
  ctaLabel?: string
  ctaUrl?: string
  order: number
  enabled: boolean
  status: CarouselStatus
  seo?: { title?: string; description?: string; canonical?: string }
  updatedAt: string
}

export type CarouselDraft = Omit<Carousel, 'id' | 'updatedAt'>