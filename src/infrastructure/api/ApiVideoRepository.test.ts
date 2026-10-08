import { describe, expect, it, vi } from 'vitest'
import { ApiVideoRepository } from './ApiVideoRepository'
import { AdminApiService } from './adminApiService'
import { ApiClient } from './apiClient'

const video = { id: 'video-1', title: 'Film', slug: 'film', description: 'Description', categoryId: 'category-1', source: { type: 'external', provider: 'youtube', url: 'https://youtube.com/watch?v=one' }, relatedPortfolioProjectIds: [], status: 'draft', updatedAt: '2026-08-18T00:00:00.000Z' } as const

describe('ApiVideoRepository', () => {
  it('uses the admin videos endpoint and preserves the returned DTO', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ success: true, data: [video], meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 } }), { status: 200 }))
    const repository = new ApiVideoRepository(new AdminApiService(new ApiClient({ baseUrl: 'http://api.test/api/v1', fetchImpl })))

    await expect(repository.list('draft')).resolves.toEqual([video])
    expect(fetchImpl).toHaveBeenCalledWith('http://api.test/api/v1/admin/videos?status=draft', expect.objectContaining({ method: 'GET' }))
  })
})
