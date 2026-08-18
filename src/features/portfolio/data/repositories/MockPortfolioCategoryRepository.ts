import type { PortfolioCategory } from '../../domain/entities/PortfolioCategory'
import type { PortfolioCategoryDraft, PortfolioCategoryRepository, PortfolioSubcategoryDraft } from '../../domain/repositories/PortfolioCategoryRepository'
import type { PortfolioProjectRepository } from '../../domain/repositories/PortfolioProjectRepository'

/** Provides isolated taxonomy CRUD and in-use archive protection for mock data. */
export class MockPortfolioCategoryRepository implements PortfolioCategoryRepository {
  private categories: PortfolioCategory[]
  private readonly projects: PortfolioProjectRepository

  constructor(categories: PortfolioCategory[], projects: PortfolioProjectRepository) {
    this.categories = categories.map((category) => this.clone(category))
    this.projects = projects
  }

  async list(): Promise<PortfolioCategory[]> { return this.categories.map((category) => this.clone(category)) }
  async create(draft: PortfolioCategoryDraft): Promise<PortfolioCategory> { const category = { ...draft, id: `category-${Date.now()}`, status: 'active' as const, subcategories: [] }; this.categories.push(category); return this.clone(category) }
  async update(id: string, changes: Partial<PortfolioCategoryDraft>): Promise<PortfolioCategory> { const index = this.categories.findIndex((category) => category.id === id); if (index < 0) throw new Error('Portfolio category not found'); this.categories[index] = { ...this.categories[index], ...changes }; return this.clone(this.categories[index]) }
  async archive(id: string): Promise<PortfolioCategory> { const category = this.categories.find((item) => item.id === id); if (!category) throw new Error('Portfolio category not found'); const projects = await this.projects.list({ categoryId: id, page: 1, pageSize: 1 }); if (projects.total > 0) throw new Error('Portfolio category is in use and cannot be archived'); category.status = 'archived'; return this.clone(category) }
  async addSubcategory(categoryId: string, draft: PortfolioSubcategoryDraft): Promise<PortfolioCategory> { const category = this.categories.find((item) => item.id === categoryId); if (!category) throw new Error('Portfolio category not found'); category.subcategories.push({ ...draft, id: `subcategory-${Date.now()}` }); return this.clone(category) }
  async updateSubcategory(categoryId: string, subcategoryId: string, changes: Partial<PortfolioSubcategoryDraft>): Promise<PortfolioCategory> { const category = this.categories.find((item) => item.id === categoryId); if (!category) throw new Error('Portfolio category not found'); const subcategory = category.subcategories.find((item) => item.id === subcategoryId); if (!subcategory) throw new Error('Portfolio subcategory not found'); Object.assign(subcategory, changes); return this.clone(category) }
  async removeSubcategory(categoryId: string, subcategoryId: string): Promise<PortfolioCategory> { const category = this.categories.find((item) => item.id === categoryId); if (!category) throw new Error('Portfolio category not found'); category.subcategories = category.subcategories.filter((item) => item.id !== subcategoryId); return this.clone(category) }

  private clone(category: PortfolioCategory): PortfolioCategory { return { ...category, subcategories: category.subcategories.map((subcategory) => ({ ...subcategory })) } }
}