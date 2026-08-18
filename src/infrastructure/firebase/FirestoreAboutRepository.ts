import type { AboutPage, AboutPageDraft } from '../../features/about/domain/entities/AboutPage'
import { aboutPageId, defaultAboutPage } from '../../features/about/domain/entities/AboutPage'
import type { AboutRepository } from '../../features/about/domain/repositories/AboutRepository'
import { FirestoreContentStore } from './firestoreContentStore'

/** Persists the single About record in the shared Firestore content schema. */
export class FirestoreAboutRepository implements AboutRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async get(): Promise<AboutPage> { const record = await this.content.getById<AboutPage>('about', aboutPageId); return record ?? { ...defaultAboutPage } }
  async save(draft: AboutPageDraft): Promise<AboutPage> { return this.content.put('about', aboutPageId, { ...draft, id: aboutPageId, updatedAt: new Date().toISOString() }, draft.title, draft.status) }
  async publish(): Promise<AboutPage> { const current = await this.get(); return this.save({ ...current, status: 'published' }) }
}
