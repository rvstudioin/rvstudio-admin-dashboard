import { describe, expect, it } from 'vitest'
import { MockContactRepository } from '../../data/repositories/MockContactRepository'
import { defaultContactDetails } from '../entities/ContactDetails'
import { initialContactEnquiries } from '../../../../infrastructure/mock/data/contact'

describe('Contact details', () => {
  it('saves details and keeps collections independent', async () => {
    const repository = new MockContactRepository(initialContactEnquiries)
    const saved = await repository.saveDetails({ ...defaultContactDetails, socialLinks: [], status: 'published' })

    expect(saved.socialLinks).toHaveLength(0)
    expect(saved.emails).toHaveLength(defaultContactDetails.emails.length)
    await expect(repository.getDetails()).resolves.toMatchObject({ status: 'published' })
  })

  it('rejects malformed emails and social URLs', async () => {
    const repository = new MockContactRepository(initialContactEnquiries)

    await expect(repository.saveDetails({ ...defaultContactDetails, emails: [{ id: 'e1', label: 'Studio', address: 'not-an-email', order: 1 }] })).rejects.toThrow('Email address is invalid')
    await expect(repository.saveDetails({ ...defaultContactDetails, socialLinks: [{ id: 's1', platform: 'instagram', label: 'Instagram', url: 'instagram', order: 1 }] })).rejects.toThrow('Social link URL is invalid')
  })
})
