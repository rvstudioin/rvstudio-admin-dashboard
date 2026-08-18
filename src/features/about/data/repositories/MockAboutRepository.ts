import type { AboutPage, AboutPageDraft } from '../../domain/entities/AboutPage'
import { aboutPageId, defaultAboutPage } from '../../domain/entities/AboutPage'
import type { AboutRepository } from '../../domain/repositories/AboutRepository'

/** Stores the single About record in isolated mock state. */
export class MockAboutRepository implements AboutRepository {
  private record: AboutPage
  constructor(initial: AboutPage = defaultAboutPage) { this.record = this.clone(initial) }
  async get(): Promise<AboutPage> { return this.clone(this.record) }
  async save(draft: AboutPageDraft): Promise<AboutPage> { this.record = this.clone({ ...draft, id: aboutPageId, updatedAt: new Date().toISOString() }); return this.clone(this.record) }
  async publish(): Promise<AboutPage> { return this.save({ ...this.record, status: 'published' }) }
  private clone(record: AboutPage): AboutPage { return { ...record, highlights: record.highlights.map((item) => ({ ...item })), team: { ...record.team, memberIds: [...record.team.memberIds] } } }
}
