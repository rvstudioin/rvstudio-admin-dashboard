import type { Testimonial } from '../../../features/testimonials/domain/entities/Testimonial'

export const initialTestimonials: Testimonial[] = [
  { id: 'testimonial-disha-dishant', name: 'Disha & Dishant', role: 'Wedding clients', quote: 'They captured every quiet moment we would have missed. The album still makes us cry.', rating: 5, featured: true, order: 1, status: 'published', updatedAt: '2026-08-15T00:00:00.000Z' },
  { id: 'testimonial-meera-shah', name: 'Meera Shah', role: 'Brand manager, Lumen Co.', quote: 'Our product launch visuals were sharp, on brand, and delivered ahead of schedule.', rating: 5, featured: false, order: 2, status: 'published', updatedAt: '2026-08-15T00:00:00.000Z' },
]
