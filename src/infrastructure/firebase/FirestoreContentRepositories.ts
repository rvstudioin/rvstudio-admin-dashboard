import type { BlogArticle, BlogArticleDraft, BlogArticleStatus, BlogCategory } from '../../features/blog/domain/entities/BlogArticle'
import type { BlogRepository } from '../../features/blog/domain/repositories/BlogRepository'
import type { ContactEnquiry, ContactEnquiryDraft, ContactEnquiryStatus } from '../../features/contact/domain/entities/ContactEnquiry'
import type { ContactDetails, ContactDetailsDraft } from '../../features/contact/domain/entities/ContactDetails'
import { contactDetailsId, defaultContactDetails, validateContactDetails } from '../../features/contact/domain/entities/ContactDetails'
import type { ContactRepository } from '../../features/contact/domain/repositories/ContactRepository'
import type { Package, PackageDraft, PackagesSectionConfig } from '../../features/services/domain/entities/Package'
import { defaultPackagesSection } from '../../features/services/domain/entities/Package'
import type { Service, ServiceDraft, ServiceStatus } from '../../features/services/domain/entities/Service'
import type { ServiceRepository } from '../../features/services/domain/repositories/ServiceRepository'
import type { ServiceSectionConfig } from '../../features/services/domain/usecases/ServiceDataExchange'
import type { Person, PersonDraft, PersonStatus } from '../../features/people/domain/entities/Person'
import type { PeopleRepository } from '../../features/people/domain/repositories/PeopleRepository'
import type { Video, VideoCategory, VideoDraft, VideoStatus } from '../../features/videos/domain/entities/Video'
import type { VideoRepository } from '../../features/videos/domain/repositories/VideoRepository'
import { FirestoreContentStore } from './firestoreContentStore'

/** Provides Firestore CRUD, ID lookup, status filtering, and name search for video records. */
export class FirestoreVideoRepository implements VideoRepository {
  private readonly content: FirestoreContentStore
  private readonly categories: VideoCategory[]
  constructor(content: FirestoreContentStore, categories: VideoCategory[] = []) { this.content = content; this.categories = categories }
  async list(status?: VideoStatus): Promise<Video[]> { return this.content.list<Video>('video', status) }
  async listCategories(): Promise<VideoCategory[]> { const records = await this.content.list<VideoCategory>('video-category'); return records.length > 0 ? records : this.categories.map((category) => ({ ...category })) }
  async createCategory(category: Omit<VideoCategory, 'id'>): Promise<VideoCategory> { return this.content.create('video-category', category, category.name) as Promise<VideoCategory> }
  async create(draft: VideoDraft): Promise<Video> { return this.content.create('video', { ...draft, updatedAt: new Date().toISOString() } as VideoDraft & { updatedAt: string }, draft.title, draft.status) as Promise<Video> }
  async update(id: string, changes: Partial<VideoDraft>): Promise<Video> { const current = await this.getById(id); return this.content.update('video', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<Video> }
  async publish(id: string): Promise<Video> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Video> { return this.update(id, { status: 'archived' }) }
  async getById(id: string): Promise<Video> { const record = await this.content.getById<Video>('video', id); if (!record) throw new Error('Video not found'); return record }
  async search(name: string): Promise<Video[]> { return this.content.list<Video>('video', undefined, name) }
  async delete(id: string): Promise<void> { await this.content.remove('video', id) }
  async importMany(videos: Video[]): Promise<Video[]> { return Promise.all(videos.map((video) => this.content.put('video', video.id, video, video.title, video.status))) }
}

/** Provides Firestore CRUD, ID lookup, status filtering, and name search for blog records. */
export class FirestoreBlogRepository implements BlogRepository {
  private readonly content: FirestoreContentStore
  private readonly categories: BlogCategory[]
  constructor(content: FirestoreContentStore, categories: BlogCategory[] = []) { this.content = content; this.categories = categories }
  async list(status?: BlogArticleStatus): Promise<BlogArticle[]> { return this.content.list<BlogArticle>('blog', status) }
  async listCategories(): Promise<BlogCategory[]> { const records = await this.content.list<BlogCategory>('blog-category'); return records.length > 0 ? records : this.categories.map((category) => ({ ...category })) }
  async createCategory(category: Omit<BlogCategory, 'id'>): Promise<BlogCategory> { return this.content.create('blog-category', category, category.name) as Promise<BlogCategory> }
  async create(draft: BlogArticleDraft): Promise<BlogArticle> { return this.content.create('blog', { ...draft, updatedAt: new Date().toISOString() } as BlogArticleDraft & { updatedAt: string }, draft.title, draft.status) as Promise<BlogArticle> }
  async update(id: string, changes: Partial<BlogArticleDraft>): Promise<BlogArticle> { const current = await this.getById(id); return this.content.update('blog', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<BlogArticle> }
  async publish(id: string): Promise<BlogArticle> { return this.update(id, { status: 'published', publishedAt: new Date().toISOString() }) }
  async archive(id: string): Promise<BlogArticle> { return this.update(id, { status: 'archived' }) }
  async getById(id: string): Promise<BlogArticle> { const record = await this.content.getById<BlogArticle>('blog', id); if (!record) throw new Error('Blog article not found'); return record }
  async search(name: string): Promise<BlogArticle[]> { return this.content.list<BlogArticle>('blog', undefined, name) }
  async delete(id: string): Promise<void> { await this.content.remove('blog', id) }
}

/** Provides Firestore CRUD, ID lookup, status filtering, and name search for people records. */
export class FirestorePeopleRepository implements PeopleRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: PersonStatus): Promise<Person[]> { return this.content.list<Person>('person', status) }
  async create(draft: PersonDraft): Promise<Person> { return this.content.create('person', { ...draft, updatedAt: new Date().toISOString() } as PersonDraft & { updatedAt: string }, draft.name, draft.status) as Promise<Person> }
  async update(id: string, changes: Partial<PersonDraft>): Promise<Person> { const current = await this.getById(id); return this.content.update('person', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.name ?? current.name), String(changes.status ?? current.status)) as Promise<Person> }
  async publish(id: string): Promise<Person> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Person> { return this.update(id, { status: 'archived' }) }
  async reorder(ids: string[]): Promise<Person[]> { const result: Person[] = []; for (const [index, id] of ids.entries()) result.push(await this.update(id, { order: index + 1 })); return result }
  async getById(id: string): Promise<Person> { const record = await this.content.getById<Person>('person', id); if (!record) throw new Error('Person not found'); return record }
  async search(name: string): Promise<Person[]> { return this.content.list<Person>('person', undefined, name) }
  async delete(id: string): Promise<void> { await this.content.remove('person', id) }
}

/** Provides Firestore CRUD, ID lookup, status filtering, and name search for contact records. */
export class FirestoreContactRepository implements ContactRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: ContactEnquiryStatus): Promise<ContactEnquiry[]> { return this.content.list<ContactEnquiry>('contact', status) }
  async create(draft: ContactEnquiryDraft): Promise<ContactEnquiry> { return this.content.create('contact', { ...draft, updatedAt: new Date().toISOString() } as ContactEnquiryDraft & { updatedAt: string }, draft.name, draft.status) as Promise<ContactEnquiry> }
  async update(id: string, changes: Partial<ContactEnquiryDraft>): Promise<ContactEnquiry> { const current = await this.getById(id); return this.content.update('contact', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, current.name, String(changes.status ?? current.status)) as Promise<ContactEnquiry> }
  async markRead(id: string): Promise<ContactEnquiry> { return this.update(id, { status: 'read' }) }
  async markReplied(id: string): Promise<ContactEnquiry> { return this.update(id, { status: 'replied' }) }
  async archive(id: string): Promise<ContactEnquiry> { return this.update(id, { status: 'archived' }) }
  async getById(id: string): Promise<ContactEnquiry> { const record = await this.content.getById<ContactEnquiry>('contact', id); if (!record) throw new Error('Contact enquiry not found'); return record }
  async search(name: string): Promise<ContactEnquiry[]> { return this.content.list<ContactEnquiry>('contact', undefined, name) }
  async delete(id: string): Promise<void> { await this.content.remove('contact', id) }
  async getDetails(): Promise<ContactDetails> { const record = await this.content.getById<ContactDetails>('contact-details', contactDetailsId); return record ?? { ...defaultContactDetails } }
  async saveDetails(details: ContactDetailsDraft): Promise<ContactDetails> { validateContactDetails(details); return this.content.put('contact-details', contactDetailsId, { ...details, id: contactDetailsId, updatedAt: new Date().toISOString() }, details.businessName, details.status) }
}

/** Provides Firestore CRUD for services and packages stored in the shared content collection. */
export class FirestoreServiceRepository implements ServiceRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: ServiceStatus): Promise<Service[]> { return this.content.list<Service>('service', status) }
  async create(draft: ServiceDraft): Promise<Service> { return this.content.create('service', { ...draft, updatedAt: new Date().toISOString() } as ServiceDraft & { updatedAt: string }, draft.title, draft.status) as Promise<Service> }
  async update(id: string, changes: Partial<ServiceDraft>): Promise<Service> { const current = await this.getById(id); return this.content.update('service', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<Service> }
  async publish(id: string): Promise<Service> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Service> { return this.update(id, { status: 'archived' }) }
  async listPackages(serviceId: string): Promise<Package[]> { return this.content.list<Package>('package').then((items) => items.filter((item) => item.serviceId === serviceId)) }
  async listAllPackages(): Promise<Package[]> { return this.content.list<Package>('package') }
  async createPackage(draft: PackageDraft): Promise<Package> { return this.content.create('package', { ...draft, updatedAt: new Date().toISOString() } as PackageDraft & { updatedAt: string }, draft.name, draft.status) as Promise<Package> }
  async updatePackage(id: string, changes: Partial<PackageDraft>): Promise<Package> { const current = await this.getPackageById(id); return this.content.update('package', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.name ?? current.name), String(changes.status ?? current.status)) as Promise<Package> }
  async publishPackage(id: string): Promise<Package> { return this.updatePackage(id, { status: 'published' }) }
  async archivePackage(id: string): Promise<Package> { return this.updatePackage(id, { status: 'archived' }) }
  async deletePackage(id: string): Promise<void> { await this.content.remove('package', id) }
  async importManyPackages(packages: Package[]): Promise<Package[]> { return Promise.all(packages.map((item) => this.content.put('package', item.id, item, item.name, item.status))) }
  async getById(id: string): Promise<Service> { const record = await this.content.getById<Service>('service', id); if (!record) throw new Error('Service not found'); return record }
  async getPackageById(id: string): Promise<Package> { const record = await this.content.getById<Package>('package', id); if (!record) throw new Error('Package not found'); return record }
  async search(name: string): Promise<Service[]> { return this.content.list<Service>('service', undefined, name) }
  async delete(id: string): Promise<void> { await this.content.remove('service', id) }
  async importMany(services: Service[]): Promise<Service[]> { return Promise.all(services.map((service) => this.content.put('service', service.id, service, service.title, service.status))) }
  async getSectionConfig(): Promise<ServiceSectionConfig> { const config = await this.content.getById<ServiceSectionConfig>('service-section', 'services-section'); return config ?? { eyebrow: 'What We Offer', titlePrefix: 'Our ', titleEm: 'Services' } }
  async saveSectionConfig(config: ServiceSectionConfig): Promise<ServiceSectionConfig> { return this.content.put('service-section', 'services-section', config, config.titleEm) }
  async getPackagesSectionConfig(): Promise<PackagesSectionConfig> { const config = await this.content.getById<PackagesSectionConfig>('package-section', 'packages-section'); return config ?? { ...defaultPackagesSection } }
  async savePackagesSectionConfig(config: PackagesSectionConfig): Promise<PackagesSectionConfig> { return this.content.put('package-section', 'packages-section', config, config.title) }
}
