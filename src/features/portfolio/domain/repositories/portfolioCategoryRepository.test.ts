import { describe, expect, it } from 'vitest'
import { initialPortfolioCategories } from '../../../../infrastructure/mock/data/portfolioCategories'
import { initialPortfolioProjects } from '../../../../infrastructure/mock/data/portfolioProjects'
import { MockPortfolioCategoryRepository } from '../../data/repositories/MockPortfolioCategoryRepository'
import { MockPortfolioProjectRepository } from '../../data/repositories/MockPortfolioProjectRepository'

describe('MockPortfolioCategoryRepository', () => {
  it('creates categories and subcategories with isolated copies', async () => {
    const projects = new MockPortfolioProjectRepository(initialPortfolioProjects)
    const repository = new MockPortfolioCategoryRepository(initialPortfolioCategories, projects)
    const category = await repository.create({ name: 'Editorial', slug: 'editorial' })
    const updated = await repository.addSubcategory(category.id, { name: 'Black and white', slug: 'black-and-white' })

    expect(updated.subcategories).toHaveLength(1)
    const listed = await repository.list()
    expect(listed.find((item) => item.id === category.id)?.subcategories[0]?.name).toBe('Black and white')
  })

  it('protects categories referenced by portfolio projects from archival', async () => {
    const projects = new MockPortfolioProjectRepository(initialPortfolioProjects)
    const repository = new MockPortfolioCategoryRepository(initialPortfolioCategories, projects)

    await expect(repository.archive('prewedding')).rejects.toThrow('in use')
    await expect(repository.archive('product')).resolves.toMatchObject({ status: 'archived' })
  })

  it('updates and removes subcategories', async () => {
    const projects = new MockPortfolioProjectRepository(initialPortfolioProjects)
    const repository = new MockPortfolioCategoryRepository(initialPortfolioCategories, projects)

    const updated = await repository.updateSubcategory('portraits', 'editorial', { name: 'Fine art' })
    expect(updated.subcategories[0]?.name).toBe('Fine art')
    await expect(repository.removeSubcategory('portraits', 'editorial')).resolves.toMatchObject({ subcategories: [] })
  })
})
