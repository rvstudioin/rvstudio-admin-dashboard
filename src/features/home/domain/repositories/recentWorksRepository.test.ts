import { describe, expect, it } from 'vitest'
import { MockRecentWorksRepository } from '../../data/repositories/MockRecentWorksRepository'
import { initialRecentWorks } from '../../../../infrastructure/mock/data/carousel'

describe('MockRecentWorksRepository', () => {
  it('returns defensive project references and updates compositions', async () => {
    const repository = new MockRecentWorksRepository(initialRecentWorks)
    const created = await repository.create({ ...initialRecentWorks[0], title: 'New selection', projectIds: ['project-a', 'project-b'] })
    const updated = await repository.update(created.id, { projectIds: ['project-b'] })

    expect(updated.projectIds).toEqual(['project-b'])
    const records = await repository.list()
    records[0]!.projectIds.push('local-only')
    expect((await repository.list())[0]!.projectIds).not.toContain('local-only')
  })
})
