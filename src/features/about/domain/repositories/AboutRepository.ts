import type { AboutPage, AboutPageDraft } from '../entities/AboutPage'

export interface AboutRepository {
  get(): Promise<AboutPage>
  save(draft: AboutPageDraft): Promise<AboutPage>
  publish(): Promise<AboutPage>
}
