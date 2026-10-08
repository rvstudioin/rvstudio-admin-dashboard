import type { BlogArticle, BlogArticleDraft, BlogArticleStatus, BlogCategory } from '../../features/blog/domain/entities/BlogArticle'
import type { BlogRepository } from '../../features/blog/domain/repositories/BlogRepository'
import type { Person, PersonDraft, PersonStatus } from '../../features/people/domain/entities/Person'
import type { PeopleRepository } from '../../features/people/domain/repositories/PeopleRepository'
import type { Testimonial, TestimonialDraft, TestimonialStatus } from '../../features/testimonials/domain/entities/Testimonial'
import type { TestimonialRepository } from '../../features/testimonials/domain/repositories/TestimonialRepository'
import type { AdminApiService } from './adminApiService'

/** API adapters for editorial repositories with complete documented route coverage. */
export class ApiBlogRepository implements BlogRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(status?: BlogArticleStatus): Promise<BlogArticle[]> { return responseData(await this.api.list<BlogArticle>('/admin/blog/articles', status ? { status } : {})) }
  async listCategories(): Promise<BlogCategory[]> { return responseData(await this.api.list<BlogCategory>('/admin/blog/categories')) }
  async createCategory(category: Omit<BlogCategory, 'id'>): Promise<BlogCategory> { return responseData(await this.api.create('/admin/blog/categories', category)) }
  async create(draft: BlogArticleDraft): Promise<BlogArticle> { return responseData(await this.api.create('/admin/blog/articles', draft)) }
  async update(id: string, changes: Partial<BlogArticleDraft>): Promise<BlogArticle> { return responseData(await this.api.update('/admin/blog/articles', id, changes)) }
  async publish(id: string): Promise<BlogArticle> { return responseData(await this.api.lifecycle('/admin/blog/articles', id, 'publish')) }
  async archive(id: string): Promise<BlogArticle> { return responseData(await this.api.lifecycle('/admin/blog/articles', id, 'archive')) }
}

export class ApiPeopleRepository implements PeopleRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(status?: PersonStatus): Promise<Person[]> { return responseData(await this.api.list<Person>('/admin/team', status ? { status } : {})) }
  async create(draft: PersonDraft): Promise<Person> { return responseData(await this.api.create('/admin/team', draft)) }
  async update(id: string, changes: Partial<PersonDraft>): Promise<Person> { return responseData(await this.api.update('/admin/team', id, changes)) }
  async publish(id: string): Promise<Person> { return responseData(await this.api.lifecycle('/admin/team', id, 'publish')) }
  async archive(id: string): Promise<Person> { return responseData(await this.api.lifecycle('/admin/team', id, 'archive')) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/team', id) }
  async reorder(ids: string[]): Promise<Person[]> { return responseData(await this.api.reorder<Person>('/admin/team', ids)) }
}

export class ApiTestimonialRepository implements TestimonialRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async list(status?: TestimonialStatus): Promise<Testimonial[]> { return responseData(await this.api.list<Testimonial>('/admin/testimonials', status ? { status } : {})) }
  async create(draft: TestimonialDraft): Promise<Testimonial> { return responseData(await this.api.create('/admin/testimonials', draft)) }
  async update(id: string, changes: Partial<TestimonialDraft>): Promise<Testimonial> { return responseData(await this.api.update('/admin/testimonials', id, changes)) }
  async publish(id: string): Promise<Testimonial> { return responseData(await this.api.lifecycle('/admin/testimonials', id, 'publish')) }
  async archive(id: string): Promise<Testimonial> { return responseData(await this.api.lifecycle('/admin/testimonials', id, 'archive')) }
  async delete(id: string): Promise<void> { await this.api.delete('/admin/testimonials', id) }
  async reorder(ids: string[]): Promise<Testimonial[]> { return responseData(await this.api.reorder<Testimonial>('/admin/testimonials', ids)) }
  async importMany(items: Testimonial[]): Promise<Testimonial[]> { return responseData(await this.api.import<Testimonial, { items: Testimonial[] }>('/admin/testimonials', items)).items }
}

function responseData<T>(response: { data: T | undefined }): T {
  if (response.data === undefined) throw new Error('The API returned no data')
  return response.data
}
