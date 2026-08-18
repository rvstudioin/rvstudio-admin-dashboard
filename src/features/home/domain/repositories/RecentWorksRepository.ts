import type { RecentWorks, RecentWorksDraft, RecentWorksSectionConfig, RecentWorksStatus } from '../entities/RecentWorks'

export interface RecentWorksRepository {
  list(status?: RecentWorksStatus): Promise<RecentWorks[]>
  create(draft: RecentWorksDraft): Promise<RecentWorks>
  update(id: string, changes: Partial<RecentWorksDraft>): Promise<RecentWorks>
  publish(id: string): Promise<RecentWorks>
  archive(id: string): Promise<RecentWorks>
  delete(id: string): Promise<void>
  importMany(items: RecentWorks[]): Promise<RecentWorks[]>
  getSectionConfig(): Promise<RecentWorksSectionConfig>
  saveSectionConfig(config: RecentWorksSectionConfig): Promise<RecentWorksSectionConfig>
}