import type { DocumentData } from 'firebase/firestore'
import { AppError } from '../../core/errors/AppError'
import { FirestoreDocumentStore } from './firestoreDocumentStore'

type ContentEnvelope<T> = {
  contentType: string
  name: string
  status?: string
  payload: T
  createdAt: string
  updatedAt: string
}

function normalizeContentType(value: string): string {
  const raw = value?.trim() ?? ''
  if (!raw) return raw
  const key = raw.toLowerCase()
  const aliases: Record<string, string> = {
    video: 'Video',
    videos: 'Video',
    blog: 'Blog',
    blogs: 'Blog',
    carousel: 'Carousel',
    carousels: 'Carousel',
    'recent-works': 'RecentWorks',
    recentworks: 'RecentWorks',
    'recent-works-section': 'RecentWorksSection',
    recentworkssection: 'RecentWorksSection',
    portfolio: 'Portfolio',
    portfolios: 'Portfolio',
    service: 'Service',
    services: 'Service',
    package: 'Package',
    packages: 'Package',
    person: 'People',
    people: 'People',
    'person-section': 'PeopleSection',
    'people-section': 'PeopleSection',
    contact: 'Contact',
    contacts: 'Contact',
    'contact-details': 'ContactDetails',
    'contactdetails': 'ContactDetails',
    'video-category': 'VideoCategory',
    'blog-category': 'BlogCategory',
    'service-section': 'ServiceSection',
    'package-section': 'PackageSection',
    about: 'About',
    aboutpage: 'About',
    'about-page': 'About',
    testimonial: 'Testimonial',
    testimonials: 'Testimonial',
    seo: 'SeoSettings',
    'seo-settings': 'SeoSettings',
    seosettings: 'SeoSettings',
  }
  return aliases[key] ?? raw
}

/** Stores all editorial records in one Firestore collection while preserving feature payloads. */
export class FirestoreContentStore {
  private readonly path = 'contentRecords'
  private readonly documents: FirestoreDocumentStore

  constructor(documents: FirestoreDocumentStore) {
    this.documents = documents
  }

  async list<T>(contentType: string, status?: string, search?: string): Promise<Array<T & { id: string }>> {
    const normalizedType = normalizeContentType(contentType)
    const records = await this.documents.list<ContentEnvelope<T> & DocumentData>(this.path)
    const normalizedSearch = search?.trim().toLowerCase()
    return records
      .filter((record) => normalizeContentType(record.contentType) === normalizedType)
      .filter((record) => !status || record.status === status)
      .filter((record) => !normalizedSearch || record.name.toLowerCase().includes(normalizedSearch))
      .map((record) => ({ ...record.payload, id: record.id } as T & { id: string }))
  }

  async getById<T>(contentType: string, id: string): Promise<(T & { id: string }) | null> {
    const records = await this.list<T>(contentType)
    return records.find((record) => record.id === id) ?? null
  }

  async create<T>(contentType: string, payload: T, name: string, status?: string): Promise<T & { id: string }> {
    const normalizedType = normalizeContentType(contentType)
    const now = new Date().toISOString()
    const id = `${normalizedType}-${crypto.randomUUID()}`
    await this.documents.set(this.path, id, { contentType: normalizedType, name, status, payload, createdAt: now, updatedAt: now })
    return { ...payload, id } as T & { id: string }
  }

  /** Upserts a content record using an externally supplied stable ID for imports. */
  async put<T>(contentType: string, id: string, payload: T, name: string, status?: string): Promise<T & { id: string }> {
    const normalizedType = normalizeContentType(contentType)
    const current = await this.getById<T>(normalizedType, id)
    const now = new Date().toISOString()
    await this.documents.set(this.path, id, { contentType: normalizedType, name, status, payload, createdAt: current ? (payload as T & { createdAt?: string }).createdAt ?? now : now, updatedAt: now })
    return { ...payload, id } as T & { id: string }
  }

  async update<T>(contentType: string, id: string, payload: T, name: string, status?: string): Promise<T & { id: string }> {
    const normalizedType = normalizeContentType(contentType)
    const current = await this.getById<T>(normalizedType, id)
    if (!current) throw new AppError('not_found', `${normalizedType} content was not found`)
    await this.documents.set(this.path, id, { contentType: normalizedType, name, status, payload, createdAt: (current as T & { createdAt?: string }).createdAt ?? new Date().toISOString(), updatedAt: new Date().toISOString() })
    return { ...payload, id } as T & { id: string }
  }

  async remove(contentType: string, id: string): Promise<void> {
    const normalizedType = normalizeContentType(contentType)
    if (!(await this.getById(normalizedType, id))) throw new AppError('not_found', `${normalizedType} content was not found`)
    await this.documents.remove(this.path, id)
  }
}
