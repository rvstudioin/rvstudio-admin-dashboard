import type { RecentWorks, RecentWorksDraft, RecentWorksSectionConfig, RecentWorksStatus } from '../../features/home/domain/entities/RecentWorks'
import type { RecentWorksRepository } from '../../features/home/domain/repositories/RecentWorksRepository'
import type { AdminApiService } from './adminApiService'

/** Sends Recent Works record CRUD to the API and retains only unavailable section configuration operations in the fallback. */
export class ApiRecentWorksRepository implements RecentWorksRepository {
  private readonly api: AdminApiService
  private readonly fallback: RecentWorksRepository
  constructor(api: AdminApiService, fallback: RecentWorksRepository) { this.api = api; this.fallback = fallback }
  async list(status?: RecentWorksStatus): Promise<RecentWorks[]> { return result(await this.api.list<RecentWorks>('/admin/recent-works', status ? { status } : {})) }
  async create(draft: RecentWorksDraft): Promise<RecentWorks> { return result(await this.api.create('/admin/recent-works', draft)) }
  async update(id: string, changes: Partial<RecentWorksDraft>): Promise<RecentWorks> { return result(await this.api.update('/admin/recent-works', id, changes)) }
  async publish(id: string): Promise<RecentWorks> { return result(await this.api.lifecycle('/admin/recent-works', id, 'publish')) }
  async archive(id: string): Promise<RecentWorks> { return result(await this.api.lifecycle('/admin/recent-works', id, 'archive')) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/recent-works', id) }
  async importMany(items: RecentWorks[]): Promise<RecentWorks[]> { return result(await this.api.import<RecentWorks, { items: RecentWorks[] }>('/admin/recent-works', items)).items }
  async getSectionConfig(): Promise<RecentWorksSectionConfig> { return this.fallback.getSectionConfig() }
  async saveSectionConfig(config: RecentWorksSectionConfig): Promise<RecentWorksSectionConfig> { return this.fallback.saveSectionConfig(config) }
}

function result<T>(response: { data: T | undefined }): T { if (response.data === undefined) throw new Error('The API returned no data'); return response.data }
