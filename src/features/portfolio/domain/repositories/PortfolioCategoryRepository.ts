import type { PortfolioCategory, PortfolioSubcategory } from '../entities/PortfolioCategory'

export type PortfolioCategoryDraft = Pick<PortfolioCategory, 'name' | 'slug'>
export type PortfolioSubcategoryDraft = Pick<PortfolioSubcategory, 'name' | 'slug'>

/** Defines mock-backed taxonomy management and protects categories referenced by projects. */
export interface PortfolioCategoryRepository {
  list(): Promise<PortfolioCategory[]>
  create(draft: PortfolioCategoryDraft): Promise<PortfolioCategory>
  update(id: string, changes: Partial<PortfolioCategoryDraft>): Promise<PortfolioCategory>
  archive(id: string): Promise<PortfolioCategory>
  addSubcategory(categoryId: string, draft: PortfolioSubcategoryDraft): Promise<PortfolioCategory>
  updateSubcategory(categoryId: string, subcategoryId: string, changes: Partial<PortfolioSubcategoryDraft>): Promise<PortfolioCategory>
  removeSubcategory(categoryId: string, subcategoryId: string): Promise<PortfolioCategory>
}