import type { MediaAsset } from '../../features/media/domain/entities/MediaAsset'
import type { MediaAssetDraft, MediaAssetListQuery, MediaAssetRepository, MediaUsage } from '../../features/media/domain/repositories/MediaAssetRepository'
import type { PortfolioProject, PortfolioProjectDraft } from '../../features/portfolio/domain/entities/PortfolioProject'
import type { PortfolioProjectListQuery, PortfolioProjectRepository } from '../../features/portfolio/domain/repositories/PortfolioProjectRepository'
import type { PaginatedResult } from '../../core/types/pagination'
import type { Carousel, CarouselDraft, CarouselStatus } from '../../features/home/domain/entities/Carousel'
import type { CarouselRepository } from '../../features/home/domain/repositories/CarouselRepository'
import type { AdminApiService } from './adminApiService'

/** API adapters for content repositories whose list/detail/mutation routes are complete. */
export class ApiMediaAssetRepository implements MediaAssetRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(query: MediaAssetListQuery = {}): Promise<PaginatedResult<MediaAsset>> {
    const result = await this.api.list<MediaAsset>('/admin/media', { ...query, sortOrder: query.sortDirection })
    return paginated(result)
  }
  async getById(id: string): Promise<MediaAsset | null> { try { return responseData(await this.api.get<MediaAsset>('/admin/media', id)) } catch (error) { if (isNotFound(error)) return null; throw error } }
  async getUsages(id: string): Promise<MediaUsage[]> { return responseData(await this.api.mediaUsage<MediaUsage>(id)) }
  async create(draft: MediaAssetDraft): Promise<MediaAsset> { return responseData(await this.api.create('/admin/media', draft)) }
  async update(id: string, changes: Partial<MediaAssetDraft>): Promise<MediaAsset> { return responseData(await this.api.update('/admin/media', id, changes)) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/media', id) }
  async archive(id: string): Promise<MediaAsset> { return responseData(await this.api.lifecycle('/admin/media', id, 'archive')) }
  async publish(id: string): Promise<MediaAsset> { return responseData(await this.api.lifecycle('/admin/media', id, 'publish')) }
}

export class ApiPortfolioProjectRepository implements PortfolioProjectRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(query: PortfolioProjectListQuery = {}): Promise<PaginatedResult<PortfolioProject>> {
    const result = await this.api.list<PortfolioProject>('/admin/portfolio/projects', { ...query, sortOrder: query.sortDirection })
    return paginated(result)
  }
  async getById(id: string): Promise<PortfolioProject | null> { try { return responseData(await this.api.get<PortfolioProject>('/admin/portfolio/projects', id)) } catch (error) { if (isNotFound(error)) return null; throw error } }
  async create(draft: PortfolioProjectDraft): Promise<PortfolioProject> { return responseData(await this.api.create('/admin/portfolio/projects', draft)) }
  async update(id: string, changes: Partial<PortfolioProjectDraft>): Promise<PortfolioProject> { return responseData(await this.api.update('/admin/portfolio/projects', id, changes)) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/portfolio/projects', id) }
  async publish(id: string): Promise<PortfolioProject> { return responseData(await this.api.lifecycle('/admin/portfolio/projects', id, 'publish')) }
  async archive(id: string): Promise<PortfolioProject> { return responseData(await this.api.lifecycle('/admin/portfolio/projects', id, 'archive')) }
}

export class ApiCarouselRepository implements CarouselRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(status?: CarouselStatus): Promise<Carousel[]> { return responseData(await this.api.list<Carousel>('/admin/carousel', status ? { status } : {})) }
  async create(draft: CarouselDraft): Promise<Carousel> { return responseData(await this.api.create('/admin/carousel', draft)) }
  async update(id: string, changes: Partial<CarouselDraft>): Promise<Carousel> { return responseData(await this.api.update('/admin/carousel', id, changes)) }
  async publish(id: string): Promise<Carousel> { return responseData(await this.api.lifecycle('/admin/carousel', id, 'publish')) }
  async archive(id: string): Promise<Carousel> { return responseData(await this.api.lifecycle('/admin/carousel', id, 'archive')) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/carousel', id) }
  async reorder(ids: string[]): Promise<Carousel[]> { return responseData(await this.api.reorder<Carousel>('/admin/carousel', ids)) }
  async importMany(items: Carousel[]): Promise<Carousel[]> { return responseData(await this.api.import<Carousel, { items: Carousel[] }>('/admin/carousel', items)).items }
}

function responseData<T>(response: { data: T | undefined }): T { if (response.data === undefined) throw new Error('The API returned no data'); return response.data }
function isNotFound(error: unknown): boolean { return error instanceof Error && 'code' in error && (error as { code?: string }).code === 'not_found' }
function paginated<T>(response: { data: T[] | undefined; meta?: { page?: number; pageSize?: number; total?: number; totalPages?: number } }): PaginatedResult<T> {
  if (!response.data || !response.meta || response.meta.page === undefined || response.meta.pageSize === undefined || response.meta.total === undefined || response.meta.totalPages === undefined) throw new Error('The API returned incomplete pagination metadata')
  return { items: response.data, page: response.meta.page, pageSize: response.meta.pageSize, total: response.meta.total, totalPages: response.meta.totalPages }
}
