export type AboutStatus = 'draft' | 'published'

export type AboutHighlight = {
  id: string
  label: string
  value: string
  order: number
}

export type AboutTeamSection = {
  title: string
  subtitle: string
  memberIds: string[]
}

export type AboutPage = {
  id: string
  eyebrow: string
  title: string
  headingLine1: string
  headingEm: string
  headingLine2: string
  subtitle: string
  paragraphs: string[]
  story: string
  mission?: string
  vision?: string
  ctaLabel?: string
  ctaLink?: string
  est?: string
  imagePublicId?: string
  imageUrl?: string
  highlights: AboutHighlight[]
  team: AboutTeamSection
  status: AboutStatus
  updatedAt: string
}

export type AboutPageDraft = Omit<AboutPage, 'id' | 'updatedAt'>

export const aboutPageId = 'about-main'

export const defaultAboutPage: AboutPage = {
  id: aboutPageId,
  eyebrow: 'About the studio',
  title: 'Stories told with patience',
  headingLine1: 'Stories told',
  headingEm: 'with patience',
  headingLine2: '',
  subtitle: 'RV Studio is a photography practice based in Gujarat.',
  paragraphs: ['We photograph weddings, portraits, and brands with a documentary eye.'],
  story: '<p>We photograph weddings, portraits, and brands with a documentary eye.</p>',
  mission: 'Make every client feel seen.',
  vision: 'Build an archive of honest Indian storytelling.',
  highlights: [
    { id: 'highlight-years', label: 'Years behind the lens', value: '12', order: 1 },
    { id: 'highlight-stories', label: 'Stories delivered', value: '450+', order: 2 },
  ],
  team: { title: 'The team', subtitle: 'The people behind the camera', memberIds: [] },
  status: 'draft',
  updatedAt: '2026-08-15T00:00:00.000Z',
}
