import type { Video, VideoCategory, VideoDraft, VideoStatus } from '../../features/videos/domain/entities/Video'
import type { VideoRepository } from '../../features/videos/domain/repositories/VideoRepository'
import type { AdminApiService } from './adminApiService'

/** Implements the existing VideoRepository against the admin API without changing Video DTO fields. */
export class ApiVideoRepository implements VideoRepository {
  private readonly api: AdminApiService

  constructor(api: AdminApiService) { this.api = api }

  async list(status?: VideoStatus): Promise<Video[]> { return data(await this.api.list<Video>('/admin/videos', status ? { status } : {})) }
  async getById(id: string): Promise<Video | null> {
    try { return data(await this.api.get<Video>('/admin/videos', id)) } catch (error) { if (isNotFound(error)) return null; throw error }
  }
  async search(name: string): Promise<Video[]> { return data(await this.api.list<Video>('/admin/videos', { search: name })) }
  async listCategories(): Promise<VideoCategory[]> { return data(await this.api.list<VideoCategory>('/admin/video-categories')) }
  async createCategory(category: Omit<VideoCategory, 'id'>): Promise<VideoCategory> { return data(await this.api.create('/admin/video-categories', category)) }
  async create(draft: VideoDraft): Promise<Video> { return data(await this.api.create('/admin/videos', draft)) }
  async update(id: string, changes: Partial<VideoDraft>): Promise<Video> { return data(await this.api.update('/admin/videos', id, changes)) }
  async publish(id: string): Promise<Video> { return data(await this.api.lifecycle('/admin/videos', id, 'publish')) }
  async archive(id: string): Promise<Video> { return data(await this.api.lifecycle('/admin/videos', id, 'archive')) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/videos', id) }
  async importMany(videos: Video[]): Promise<Video[]> { return data(await this.api.import<Video, { items: Video[] }>('/admin/videos', videos)).items }
}

function data<T>(response: { data: T | undefined }): T {
  if (response.data === undefined) throw new Error('The API returned no data')
  return response.data
}

function isNotFound(error: unknown): boolean {
  return error instanceof Error && 'code' in error && (error as { code?: string }).code === 'not_found'
}
