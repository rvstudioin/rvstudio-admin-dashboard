import type { Video, VideoSource } from '../entities/Video'

export const videoCsvHeaders = ['id', 'title', 'slug', 'description', 'categoryId', 'sourceType', 'sourceProvider', 'sourceUrl', 'relatedPortfolioProjectIds', 'status', 'seoTitle', 'seoDescription', 'canonical', 'updatedAt'] as const

type RawVideo = Partial<Omit<Video, 'source' | 'seo'>> & { source?: { type?: string; provider?: string; publicId?: string; url?: string }; seo?: Video['seo']; sourceType?: string; sourceProvider?: string; sourceUrl?: string; relatedPortfolioProjectIds?: string | string[]; seoTitle?: string; seoDescription?: string; canonical?: string }

/** Validates and normalizes supplied JSON or CSV-shaped data into the Video domain contract. */
export function normalizeVideoRecords(input: unknown): Video[] {
  if (!Array.isArray(input)) throw new Error('Video import must be a JSON array')
  const ids = new Set<string>()
  return input.map((value, index) => {
    const record = normalizeVideo(value as RawVideo, index)
    if (ids.has(record.id)) throw new Error(`Duplicate video id at row ${index + 1}: ${record.id}`)
    ids.add(record.id)
    return record
  })
}

/** Converts a normalized Video list into a stable CSV document. */
export function videosToCsv(videos: Video[]): string {
  const rows = [videoCsvHeaders.join(',')]
  for (const video of videos) rows.push(videoCsvHeaders.map((header) => csvEscape(videoCsvValue(video, header))).join(','))
  return rows.join('\n')
}

/** Parses the supported flat Video CSV format with quoted-field handling. */
export function parseVideosCsv(csv: string): Video[] {
  const rows = parseCsv(csv)
  if (rows.length < 2) throw new Error('Video CSV must include a header and at least one row')
  const header = rows[0]
  if (header.join(',') !== videoCsvHeaders.join(',')) throw new Error(`Video CSV header must be: ${videoCsvHeaders.join(',')}`)
  return normalizeVideoRecords(rows.slice(1).map((row) => Object.fromEntries(videoCsvHeaders.map((key, index) => [key, row[index] ?? '']))))
}

/** Serializes videos as readable JSON for backup and re-import. */
export function videosToJson(videos: Video[]): string {
  return JSON.stringify(videos, null, 2)
}

function normalizeVideo(raw: RawVideo, index: number): Video {
  const id = requiredString(raw.id, 'id', index)
  const title = requiredString(raw.title, 'title', index)
  const slug = requiredString(raw.slug, 'slug', index)
  const description = requiredString(raw.description, 'description', index)
  const categoryId = requiredString(raw.categoryId, 'categoryId', index)
  const status = raw.status
  if (status !== 'draft' && status !== 'published' && status !== 'archived') throw new Error(`Invalid video status at row ${index + 1}`)
  const source = normalizeSource(raw, index)
  const updatedAt = requiredString(raw.updatedAt, 'updatedAt', index)
  const related = Array.isArray(raw.relatedPortfolioProjectIds) ? raw.relatedPortfolioProjectIds : String(raw.relatedPortfolioProjectIds ?? '').split('|').map((item) => item.trim()).filter(Boolean)
  const seo = raw.seo ?? (raw.seoTitle || raw.seoDescription || raw.canonical ? { title: raw.seoTitle || undefined, description: raw.seoDescription || undefined, canonical: raw.canonical || undefined } : undefined)
  return { id, title, slug, description, categoryId, source, relatedPortfolioProjectIds: related, status, seo, updatedAt }
}

function normalizeSource(raw: RawVideo, index: number): VideoSource {
  const sourceType = raw.sourceType ?? raw.source?.type
  const sourceUrl = raw.sourceUrl ?? raw.source?.url
  if (typeof sourceUrl !== 'string' || !/^https?:\/\//i.test(sourceUrl)) throw new Error(`Invalid video URL at row ${index + 1}`)
  if (sourceType === 'youtube' || (sourceType === 'external' && (raw.sourceProvider ?? raw.source?.provider) === 'youtube')) return { type: 'external', provider: 'youtube', url: sourceUrl }
  if (sourceType === 'vimeo') return { type: 'external', provider: 'vimeo', url: sourceUrl }
  if (sourceType === 'other' || sourceType === 'external') return { type: 'external', provider: 'other', url: sourceUrl }
  if (sourceType === 'cloudinary' && raw.source?.publicId) return { type: 'cloudinary', publicId: raw.source.publicId, url: sourceUrl }
  throw new Error(`Unsupported video source type at row ${index + 1}`)
}

function requiredString(value: unknown, field: string, index: number): string { if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing video ${field} at row ${index + 1}`); return value.trim() }
function csvEscape(value: string): string { return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value }
function videoCsvValue(video: Video, header: typeof videoCsvHeaders[number]): string { switch (header) { case 'id': return video.id; case 'title': return video.title; case 'slug': return video.slug; case 'description': return video.description; case 'categoryId': return video.categoryId; case 'sourceType': return video.source.type === 'external' ? video.source.provider : 'cloudinary'; case 'sourceProvider': return video.source.type === 'external' ? video.source.provider : ''; case 'sourceUrl': return video.source.url; case 'relatedPortfolioProjectIds': return video.relatedPortfolioProjectIds.join('|'); case 'status': return video.status; case 'seoTitle': return video.seo?.title ?? ''; case 'seoDescription': return video.seo?.description ?? ''; case 'canonical': return video.seo?.canonical ?? ''; case 'updatedAt': return video.updatedAt } }
function parseCsv(csv: string): string[][] { const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false; for (let index = 0; index < csv.length; index += 1) { const char = csv[index]; const next = csv[index + 1]; if (char === '"' && quoted && next === '"') { cell += '"'; index += 1 } else if (char === '"') quoted = !quoted; else if (char === ',' && !quoted) { row.push(cell); cell = '' } else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && next === '\n') index += 1; row.push(cell); rows.push(row); row = []; cell = '' } else cell += char } if (cell || row.length) { row.push(cell); rows.push(row) } return rows }
