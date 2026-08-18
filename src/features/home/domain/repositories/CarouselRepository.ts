import type { Carousel, CarouselDraft, CarouselStatus } from '../entities/Carousel'

export interface CarouselRepository {
  list(status?: CarouselStatus): Promise<Carousel[]>
  create(draft: CarouselDraft): Promise<Carousel>
  update(id: string, changes: Partial<CarouselDraft>): Promise<Carousel>
  publish(id: string): Promise<Carousel>
  archive(id: string): Promise<Carousel>
  delete(id: string): Promise<void>
  reorder(ids: string[]): Promise<Carousel[]>
  importMany(items: Carousel[]): Promise<Carousel[]>
}