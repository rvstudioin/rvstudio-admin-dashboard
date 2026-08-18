import { useState, type FormEvent } from 'react'
import type { HomeSection, HomeSectionType } from '../../domain/entities/HomePage'
import { Button } from '../../../../shared/ui/Button'
import { ContentEditor } from '../../../../shared/ui/ContentEditor'

type HomeSectionEditorProps = {
  section?: HomeSection
  order: number
  onSave: (section: HomeSection) => void
  onClose: () => void
}

const sectionTypes: Array<{ value: HomeSectionType; label: string }> = [
  { value: 'carousel', label: 'Carousel' },
  { value: 'selected-stories', label: 'Selected stories' },
  { value: 'about-preview', label: 'About preview' },
  { value: 'services', label: 'Services' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'contact-cta', label: 'Contact CTA' },
]

/** Edits a Home section identity and rich description before draft persistence. */
export function HomeSectionEditor({ section, order, onSave, onClose }: HomeSectionEditorProps) {
  const [draft, setDraft] = useState<HomeSection>(() => ({ id: section?.id ?? `section-${Date.now()}`, type: section?.type ?? 'about-preview', title: section?.title ?? '', description: section?.description ?? '', enabled: section?.enabled ?? true, order: section?.order ?? order, selectedProjectIds: section?.selectedProjectIds ?? [], slides: section?.slides }))
  const update = <Key extends keyof HomeSection>(key: Key, value: HomeSection[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const save = (event: FormEvent) => { event.preventDefault(); onSave(draft) }

  return <form className="panel form-grid home-section-editor" onSubmit={save}><div className="panel-heading form-wide"><div><p className="eyebrow">{section ? 'Edit section' : 'New section'}</p><h2>{section?.title || 'Home section'}</h2></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Use section</Button></div></div><label className="field"><span className="field-label">Section title</span><input className="input" value={draft.title} onChange={(event) => update('title', event.target.value)} required /></label><label className="field"><span className="field-label">Section type</span><select className="input" value={draft.type} onChange={(event) => update('type', event.target.value as HomeSectionType)}>{sectionTypes.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}</select></label><div className="form-wide"><ContentEditor id="home-section-description" label="Section description" value={draft.description ?? ''} onChange={(description) => update('description', description)} rows={4} /></div>{draft.type === 'selected-stories' ? <label className="field form-wide"><span className="field-label">Selected project IDs</span><input className="input" value={(draft.selectedProjectIds ?? []).join(', ')} onChange={(event) => update('selectedProjectIds', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="project-id, project-id" /></label> : null}</form>
}