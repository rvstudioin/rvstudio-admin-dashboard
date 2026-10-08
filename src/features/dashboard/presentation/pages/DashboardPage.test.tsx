import { computeDashboardSummary } from './DashboardPage'

describe('DashboardPage', () => {
  it('renders summary values from the repository layer', () => {
    const summary = computeDashboardSummary({
      mediaTotal: 42,
      publishedPortfolioTotal: 9,
      draftPortfolioTotal: 2,
      publishedBlogs: 5,
      draftBlogs: 1,
      publishedServices: 3,
      draftServices: 2,
      publishedVideos: 4,
      draftVideos: 1,
      enquiries: [
        { status: 'unread' },
        { status: 'read' },
      ],
    })

    expect(summary).toEqual({
      publishedStories: 21,
      mediaAssets: 42,
      openEnquiries: 1,
      draftsInProgress: 6,
    })
  })
})
