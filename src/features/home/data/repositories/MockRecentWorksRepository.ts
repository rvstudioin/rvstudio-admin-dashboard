import type { RecentWorks, RecentWorksDraft, RecentWorksSectionConfig, RecentWorksStatus } from '../../domain/entities/RecentWorks'
import { defaultRecentWorksSection } from '../../domain/entities/RecentWorks'
import type { RecentWorksRepository } from '../../domain/repositories/RecentWorksRepository'

/** Provides isolated Recent Works composition CRUD for mock development. */
export class MockRecentWorksRepository implements RecentWorksRepository {
  private items: RecentWorks[]
  private section: RecentWorksSectionConfig = { ...defaultRecentWorksSection }
  constructor(initial: RecentWorks[]) { this.items = initial.map((item) => this.clone(item)) }
  async list(status?: RecentWorksStatus): Promise<RecentWorks[]> { return this.items.filter((item) => !status || item.status === status).map((item) => this.clone(item)) }
  async create(draft: RecentWorksDraft): Promise<RecentWorks> { const item = { ...draft, id: `recent-works-${Date.now()}`, updatedAt: new Date().toISOString() }; this.items.push(item); return this.clone(item) }
  async update(id: string, changes: Partial<RecentWorksDraft>): Promise<RecentWorks> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Recent Works record not found'); this.items[index] = { ...this.items[index], ...changes, updatedAt: new Date().toISOString() }; return this.clone(this.items[index]) }
  async publish(id: string): Promise<RecentWorks> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<RecentWorks> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Recent Works record not found'); this.items.splice(index, 1) }
  async importMany(records: RecentWorks[]): Promise<RecentWorks[]> { return records.map((record) => { const index = this.items.findIndex((item) => item.id === record.id); const stored = this.clone(record); if (index < 0) this.items.push(stored); else this.items[index] = stored; return this.clone(stored) }) }
  async getSectionConfig(): Promise<RecentWorksSectionConfig> { return { ...this.section } }
  async saveSectionConfig(config: RecentWorksSectionConfig): Promise<RecentWorksSectionConfig> { this.section = { ...config }; return { ...this.section } }
  private clone(item: RecentWorks): RecentWorks { return { ...item, projectIds: [...item.projectIds], items: item.items?.map((entry) => ({ ...entry })) } }
}
