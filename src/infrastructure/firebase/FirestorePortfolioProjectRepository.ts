import type { PortfolioProject, PortfolioProjectDraft, PortfolioProjectStatus } from '../../features/portfolio/domain/entities/PortfolioProject'
import type { PortfolioProjectListQuery, PortfolioProjectRepository } from '../../features/portfolio/domain/repositories/PortfolioProjectRepository'
import type { PaginatedResult } from '../../core/types/pagination'
import { FirestoreContentStore } from './firestoreContentStore'

/** Provides Firestore CRUD, ID lookup, status filtering, pagination, and name search for portfolio records. */
export class FirestorePortfolioProjectRepository implements PortfolioProjectRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }

  async list(query: PortfolioProjectListQuery = {}): Promise<PaginatedResult<PortfolioProject>> {
    const records = await this.content.list<PortfolioProject>('portfolio', query.status, query.search)
    const filtered = records.filter((project) => !query.categoryId || project.categoryId === query.categoryId).filter((project) => query.featured === undefined || project.featured === query.featured)
    const page = Math.max(1, query.page ?? 1)
    const pageSize = Math.max(1, query.pageSize ?? 20)
    const sorted = filtered.sort((first, second) => String(first[query.sortBy ?? 'updatedAt']).localeCompare(String(second[query.sortBy ?? 'updatedAt'])) * (query.sortDirection === 'asc' ? 1 : -1))
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: sorted.length, totalPages: Math.ceil(sorted.length / pageSize) }
  }

  async getById(id: string): Promise<PortfolioProject | null> { return this.content.getById<PortfolioProject>('portfolio', id) }
  async create(draft: PortfolioProjectDraft): Promise<PortfolioProject> { return this.content.create('portfolio', { ...draft, updatedAt: new Date().toISOString(), createdAt: new Date().toISOString() } as PortfolioProjectDraft & { createdAt: string; updatedAt: string }, draft.title, draft.status) as Promise<PortfolioProject> }
  async update(id: string, changes: Partial<PortfolioProjectDraft>): Promise<PortfolioProject> { const current = await this.getById(id); if (!current) throw new Error('Portfolio project not found'); return this.content.update('portfolio', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<PortfolioProject> }
  async delete(id: string): Promise<void> { await this.content.remove('portfolio', id) }
  async publish(id: string): Promise<PortfolioProject> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<PortfolioProject> { return this.update(id, { status: 'archived' }) }
  async search(name: string): Promise<PortfolioProject[]> { return this.content.list<PortfolioProject>('portfolio', undefined, name) }
  async listByStatus(status: PortfolioProjectStatus): Promise<PortfolioProject[]> { return this.content.list<PortfolioProject>('portfolio', status) }
}
