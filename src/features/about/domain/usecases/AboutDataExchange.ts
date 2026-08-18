import type { AboutPage, AboutPageDraft } from '../entities/AboutPage'
import { defaultAboutPage } from '../entities/AboutPage'

type ImportedStat = { value?: string | number; label?: string }

type AboutImport = {
  aboutSection?: {
    eyebrow?: string
    headingLine1?: string
    headingEm?: string
    headingLine2?: string
    title?: string
    subtitle?: string
    paragraphs?: string[]
    stats?: ImportedStat[]
    ctaLabel?: string
    ctaLink?: string
    imagePublicId?: string
    imageUrl?: string
    est?: string
  }
}

function toSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

/** Validates the public about payload and maps it onto the About draft, resolving Cloudinary image IDs. */
export function normalizeAboutImport(input: unknown, cloudName: string, current: AboutPageDraft = defaultAboutPage): AboutPageDraft {
  const section = (input as AboutImport)?.aboutSection
  if (!section) throw new Error('About import must contain an aboutSection object')
  const headingLine1 = section.headingLine1?.trim() ?? ''
  const headingEm = section.headingEm?.trim() ?? ''
  const headingLine2 = section.headingLine2?.trim() ?? ''
  const title = section.title?.trim() || [headingLine1, headingEm, headingLine2].filter(Boolean).join(' ')
  if (!title) throw new Error('About import requires a title or heading parts')
  const paragraphs = (section.paragraphs ?? []).map((entry) => String(entry).trim()).filter(Boolean)
  if (paragraphs.length === 0) throw new Error('About import requires at least one paragraph')
  const publicId = section.imagePublicId?.trim()
  return {
    ...current,
    eyebrow: section.eyebrow?.trim() || current.eyebrow,
    title,
    headingLine1,
    headingEm,
    headingLine2,
    subtitle: section.subtitle?.trim() || paragraphs[0],
    paragraphs,
    story: paragraphs.map((entry) => `<p>${entry}</p>`).join(''),
    ctaLabel: section.ctaLabel?.trim() || undefined,
    ctaLink: section.ctaLink?.trim() || undefined,
    est: section.est?.trim() || undefined,
    imagePublicId: publicId,
    imageUrl: publicId ? `https://res.cloudinary.com/${cloudName}/image/upload/${publicId}` : section.imageUrl?.trim() || undefined,
    highlights: (section.stats ?? []).map((stat, index) => {
      if (!stat.label?.trim() || stat.value === undefined || String(stat.value).trim() === '') throw new Error(`About stat value and label are required at row ${index + 1}`)
      return { id: `highlight-${toSlug(stat.label)}`, label: stat.label.trim(), value: String(stat.value).trim(), order: index + 1 }
    }),
  }
}

/** Serialises the About draft into the public payload shape. */
export function toAboutPayload(draft: AboutPageDraft | AboutPage): Record<string, unknown> {
  return {
    aboutSection: {
      eyebrow: draft.eyebrow,
      headingLine1: draft.headingLine1,
      headingEm: draft.headingEm,
      headingLine2: draft.headingLine2,
      paragraphs: draft.paragraphs,
      stats: [...draft.highlights].sort((first, second) => first.order - second.order).map((item) => ({ value: item.value, label: item.label })),
      ctaLabel: draft.ctaLabel,
      ctaLink: draft.ctaLink,
      imagePublicId: draft.imagePublicId,
      est: draft.est,
    },
  }
}
