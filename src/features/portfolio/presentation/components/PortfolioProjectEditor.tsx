import { useState } from 'react'
import type { MediaAsset } from '../../../media/domain/entities/MediaAsset'
import type { PortfolioCategory } from '../../domain/entities/PortfolioCategory'
import type { PortfolioClient } from '../../domain/entities/PortfolioClient'
import type { PortfolioProject, PortfolioProjectDraft } from '../../domain/entities/PortfolioProject'
import { validatePortfolioProject, type PortfolioProjectValidationErrors } from '../../domain/usecases/ValidatePortfolioProject'
import { Button } from '../../../../shared/ui/Button'
import { ContentEditor } from '../../../../shared/ui/ContentEditor'
import { MediaGalleryPicker } from '../../../media/presentation/components/MediaGalleryPicker'
import { PortfolioPreview } from './PortfolioPreview'

type PortfolioProjectEditorProps = {
  project?: PortfolioProject
  categories: PortfolioCategory[]
  clients: PortfolioClient[]
  media: MediaAsset[]
  onSave: (draft: PortfolioProjectDraft, id?: string) => Promise<void>
  onClose: () => void
}

/** Edits portfolio identity, rich description, gallery media IDs, SEO metadata, and publishing state. */
export function PortfolioProjectEditor({ project, categories, clients, media, onSave, onClose }: PortfolioProjectEditorProps) {
  const [draft, setDraft] = useState<PortfolioProjectDraft>({ title: project?.title ?? '', slug: project?.slug ?? '', categoryId: project?.categoryId ?? categories[0]?.id ?? '', subcategoryId: project?.subcategoryId, clientId: project?.clientId, location: project?.location, date: project?.date, description: project?.description ?? '', coverMediaId: project?.coverMediaId, galleryMediaIds: project?.galleryMediaIds ?? [], featured: project?.featured ?? false, status: project?.status ?? 'draft', seo: project?.seo ?? {} })
  const [errors, setErrors] = useState<PortfolioProjectValidationErrors>({})
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const update = <Key extends keyof PortfolioProjectDraft>(key: Key, value: PortfolioProjectDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const save = async () => {
    const validationErrors = validatePortfolioProject(draft)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return
    setSaving(true)
    try { await onSave(draft, project?.id); onClose() } finally { setSaving(false) }
  }
  const gallery = media.filter((asset) => draft.galleryMediaIds.includes(asset.id))
  const previewProject = { ...draft, id: project?.id ?? 'preview', createdAt: project?.createdAt ?? '', updatedAt: project?.updatedAt ?? '' }

  return <div className="editor-layout">
    <section className="panel project-editor">
      <div className="panel-heading"><div><p className="eyebrow">{project ? 'Edit story' : 'New story'}</p><h2>Portfolio project</h2></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={() => setShowPreview((current) => !current)}>{showPreview ? 'Edit story' : 'Preview story'}</Button><Button variant="quiet" type="button" onClick={onClose}>Close</Button></div></div>
      <div className="form-stack">
        <label className="field"><span className="field-label">Title</span><input className="input" value={draft.title} onChange={(event) => update('title', event.target.value)} />{errors.title ? <small className="field-error">{errors.title}</small> : null}</label>
        <label className="field"><span className="field-label">Slug</span><input className="input" value={draft.slug} onChange={(event) => update('slug', event.target.value)} />{errors.slug ? <small className="field-error">{errors.slug}</small> : null}</label>
        <div className="form-two-column"><label className="field"><span className="field-label">Category</span><select className="input" value={draft.categoryId} onChange={(event) => update('categoryId', event.target.value)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{errors.categoryId ? <small className="field-error">{errors.categoryId}</small> : null}</label><label className="field"><span className="field-label">Client (optional)</span><select className="input" value={draft.clientId ?? ''} onChange={(event) => update('clientId', event.target.value || undefined)}><option value="">Independent project</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label></div>
        <ContentEditor id="portfolio-description" label="Description" value={draft.description} onChange={(description) => update('description', description)} required />
        {errors.description ? <small className="field-error">{errors.description}</small> : null}
        <MediaGalleryPicker assets={media} selectedIds={draft.galleryMediaIds} onToggle={(mediaId) => update('galleryMediaIds', draft.galleryMediaIds.includes(mediaId) ? draft.galleryMediaIds.filter((id) => id !== mediaId) : [...draft.galleryMediaIds, mediaId])} />
      </div>
      <div className="editor-actions"><Button type="button" disabled={saving} onClick={() => void save()}>{saving ? 'Saving...' : 'Save draft'}</Button></div>
    </section>
    {showPreview ? <PortfolioPreview project={previewProject} gallery={gallery} /> : null}
  </div>
}
