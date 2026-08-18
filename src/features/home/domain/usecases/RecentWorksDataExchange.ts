import type { RecentWorks, RecentWorksItem, RecentWorksLayout, RecentWorksSectionConfig, RecentWorksStyle } from '../entities/RecentWorks'
import { defaultRecentWorksSection, recentWorksLayouts, recentWorksStyles } from '../entities/RecentWorks'

type ImportedItem = { id?: string; label?: string; title?: string; style?: string; projectId?: string }

type RecentWorksImport = {
  recentWorks?: ImportedItem[]
  recentWorksSection?: Partial<RecentWorksSectionConfig>
  layout?: string
}

export const recentWorksCompositionId = 'recent-works-main'
export const recentWorksCsvHeaders = ['id', 'label', 'title', 'style']

function toStyle(value: string | undefined, row: number): RecentWorksStyle {
  const style = recentWorksStyles.find((candidate) => candidate === value)
  if (!style) throw new Error(`Recent works style is unsupported at row ${row}`)
  return style
}

/** Validates the attached recent works payload and maps tiles plus section presentation to the domain schema. */
export function normalizeRecentWorksImport(input: unknown, cloudName: string): { composition: RecentWorks; section: RecentWorksSectionConfig } {
  const value = input as RecentWorksImport
  if (!value || !Array.isArray(value.recentWorks)) throw new Error('Recent works import must contain a recentWorks array')
  const seen = new Set<string>()
  const items: RecentWorksItem[] = value.recentWorks.map((item, index) => {
    const row = index + 1
    if (!item.id?.trim() || !item.title?.trim() || !item.label?.trim()) throw new Error(`Recent works id, label, and title are required at row ${row}`)
    const publicId = item.id.trim()
    if (seen.has(publicId)) throw new Error(`Duplicate recent works id: ${publicId}`)
    seen.add(publicId)
    return {
      id: publicId,
      label: item.label.trim(),
      title: item.title.trim(),
      style: toStyle(item.style, row),
      source: { type: 'external', url: `https://res.cloudinary.com/${cloudName}/image/upload/${publicId}` },
      order: row,
      projectId: item.projectId?.trim() || undefined,
    }
  })
  const section: RecentWorksSectionConfig = {
    eyebrow: value.recentWorksSection?.eyebrow?.trim() || defaultRecentWorksSection.eyebrow,
    titlePrefix: value.recentWorksSection?.titlePrefix ?? defaultRecentWorksSection.titlePrefix,
    titleEm: value.recentWorksSection?.titleEm?.trim() || defaultRecentWorksSection.titleEm,
    viewAllLabel: value.recentWorksSection?.viewAllLabel?.trim() || defaultRecentWorksSection.viewAllLabel,
    viewAllLink: value.recentWorksSection?.viewAllLink?.trim() || defaultRecentWorksSection.viewAllLink,
  }
  const composition: RecentWorks = {
    id: recentWorksCompositionId,
    title: `${section.titlePrefix}${section.titleEm}`.trim(),
    subtitle: section.eyebrow,
    projectIds: items.map((item) => item.projectId).filter((id): id is string => Boolean(id)),
    items,
    layout: recentWorksLayouts.find((candidate) => candidate === value.layout) ?? 'auto',
    maxItems: items.length,
    featuredOnly: false,
    status: 'published',
    updatedAt: new Date().toISOString(),
  }
  return { composition, section }
}

/** Serialises a composition and its section copy into the exchange payload shape. */
export function toRecentWorksPayload(items: RecentWorksItem[], section: RecentWorksSectionConfig, layout: RecentWorksLayout): Record<string, unknown> {
  return {
    recentWorks: items.map((item) => ({ id: item.id, label: item.label, title: item.title, style: item.style })),
    recentWorksSection: section,
    layout,
  }
}

/** Converts CSV rows into the exchange payload shape so they can be reviewed as JSON. */
export function recentWorksCsvToJson(rows: Array<Record<string, string>>, section: RecentWorksSectionConfig, layout: RecentWorksLayout): Record<string, unknown> {
  return { recentWorks: rows.map((row) => ({ id: row.id, label: row.label, title: row.title, style: row.style })), recentWorksSection: section, layout }
}
