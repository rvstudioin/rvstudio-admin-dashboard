export type RecentWorksStatus = 'draft' | 'published' | 'archived'
export type RecentWorksStyle = 'photo-w' | 'photo-p' | 'photo-c' | 'photo-e' | 'photo-n'
export type RecentWorksLayout = 'auto' | 'grid-1' | 'grid-2' | 'grid-3' | 'grid-4' | 'grid-5-editorial' | 'grid-5-hero-quad' | 'grid-5-row'
export type RecentWorksItemSource = { type: 'media'; mediaId: string } | { type: 'external'; url: string }

export type RecentWorksItem = {
  id: string
  label: string
  title: string
  style: RecentWorksStyle
  source: RecentWorksItemSource
  order: number
  projectId?: string
}

export type RecentWorksSectionConfig = {
  eyebrow: string
  titlePrefix: string
  titleEm: string
  viewAllLabel: string
  viewAllLink: string
}

export const recentWorksStyles: RecentWorksStyle[] = ['photo-w', 'photo-p', 'photo-c', 'photo-e', 'photo-n']
export const recentWorksLayouts: RecentWorksLayout[] = ['auto', 'grid-1', 'grid-2', 'grid-3', 'grid-4', 'grid-5-editorial', 'grid-5-hero-quad', 'grid-5-row']

export const recentWorksLayoutLabels: Record<RecentWorksLayout, string> = {
  auto: 'Auto (match tile count)',
  'grid-1': '1 tile · Full width',
  'grid-2': '2 tiles · Two across',
  'grid-3': '3 tiles · Three across',
  'grid-4': '4 tiles · Four across',
  'grid-5-editorial': '5 tiles · Editorial (1 large + 4)',
  'grid-5-hero-quad': '5 tiles · Hero + 2x2 block',
  'grid-5-row': '5 tiles · Single horizontal row',
}

export const defaultRecentWorksSection: RecentWorksSectionConfig = { eyebrow: 'Recent Works', titlePrefix: 'Selected ', titleEm: 'Stories', viewAllLabel: 'View All Work', viewAllLink: '/portfolio' }

export type RecentWorks = {
  id: string
  title: string
  subtitle?: string
  description?: string
  projectIds: string[]
  items?: RecentWorksItem[]
  layout?: RecentWorksLayout
  maxItems: number
  featuredOnly: boolean
  status: RecentWorksStatus
  updatedAt: string
}

export type RecentWorksDraft = Omit<RecentWorks, 'id' | 'updatedAt'>