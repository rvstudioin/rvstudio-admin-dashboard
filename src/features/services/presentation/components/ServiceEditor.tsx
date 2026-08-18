import { useState, type FormEvent } from 'react'
import type { Service, ServiceDraft } from '../../domain/entities/Service'
import { Button } from '../../../../shared/ui/Button'
import { ContentEditor } from '../../../../shared/ui/ContentEditor'

type ServiceEditorProps = {
  service?: Service
  order: number
  saving: boolean
  onSave: (draft: ServiceDraft, id?: string) => Promise<void>
  onClose: () => void
}

/** Edits service identity and rich description while keeping persistence behind the repository boundary. */
export function ServiceEditor({ service, order, saving, onSave, onClose }: ServiceEditorProps) {
  const [draft, setDraft] = useState<ServiceDraft>({ title: service?.title ?? '', slug: service?.slug ?? '', tagline: service?.tagline ?? '', description: service?.description ?? '', galleryMediaIds: service?.galleryMediaIds ?? [], features: service?.features ?? [], order: service?.order ?? order, status: service?.status ?? 'draft', seo: service?.seo ?? {} })
  const update = <Key extends keyof ServiceDraft>(key: Key, value: ServiceDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const save = async (event: FormEvent) => { event.preventDefault(); await onSave(draft, service?.id) }

  return <form className="panel form-grid service-editor" onSubmit={(event) => void save(event)}><div className="panel-heading form-wide"><div><p className="eyebrow">{service ? 'Edit service' : 'New service'}</p><h2>{service?.title ?? 'Service details'}</h2></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save draft'}</Button></div></div><label className="field"><span className="field-label">Title</span><input className="input" value={draft.title} onChange={(event) => update('title', event.target.value)} required /></label><label className="field"><span className="field-label">Slug</span><input className="input" value={draft.slug} onChange={(event) => update('slug', event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label><label className="field"><span className="field-label">Tagline</span><input className="input" value={draft.tagline} onChange={(event) => update('tagline', event.target.value)} required /></label><div className="form-wide"><ContentEditor id="service-description" label="Description" value={draft.description} onChange={(description) => update('description', description)} rows={5} required /></div></form>
}