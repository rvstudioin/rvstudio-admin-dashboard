import { useState, type FormEvent } from 'react'
import type { Package, PackageDraft, PricingType } from '../../domain/entities/Package'
import { Button } from '../../../../shared/ui/Button'
import { ContentEditor } from '../../../../shared/ui/ContentEditor'

type PackageEditorProps = {
  packageItem: Package
  saving: boolean
  onSave: (draft: PackageDraft, id: string) => Promise<void>
  onClose: () => void
}

/** Edits package pricing, rich description, and ordered content items. */
export function PackageEditor({ packageItem, saving, onSave, onClose }: PackageEditorProps) {
  const [draft, setDraft] = useState<PackageDraft>({ ...packageItem, items: packageItem.items.map((item) => ({ ...item })) })
  const update = <Key extends keyof PackageDraft>(key: Key, value: PackageDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const addItem = () => update('items', [...draft.items, { id: `item-${Date.now()}`, content: '', order: draft.items.length + 1 }])
  const moveItem = (index: number, direction: -1 | 1) => { const target = index + direction; if (target < 0 || target >= draft.items.length) return; const items = [...draft.items]; [items[index], items[target]] = [items[target], items[index]]; update('items', items.map((item, itemIndex) => ({ ...item, order: itemIndex + 1 }))) }
  const save = async (event: FormEvent) => { event.preventDefault(); await onSave(draft, packageItem.id) }

  return <form className="panel form-grid package-editor" onSubmit={(event) => void save(event)}><div className="panel-heading form-wide"><div><p className="eyebrow">Edit package</p><h3>{packageItem.name}</h3></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save package'}</Button></div></div><label className="field"><span className="field-label">Name</span><input className="input" value={draft.name} onChange={(event) => update('name', event.target.value)} required /></label><label className="field"><span className="field-label">Slug</span><input className="input" value={draft.slug} onChange={(event) => update('slug', event.target.value)} required /></label><label className="field"><span className="field-label">Pricing</span><select className="input" value={draft.pricingType} onChange={(event) => update('pricingType', event.target.value as PricingType)}><option value="fixed">Fixed</option><option value="starting-from">Starting from</option><option value="custom-quote">Custom quote</option></select></label><label className="field"><span className="field-label">Price</span><input className="input" type="number" min="0" value={draft.price ?? ''} onChange={(event) => update('price', event.target.value ? Number(event.target.value) : undefined)} /></label><div className="form-wide"><ContentEditor id="package-description" label="Description" value={draft.description} onChange={(description) => update('description', description)} rows={4} required /></div><div className="field form-wide"><div className="panel-heading"><span className="field-label">Package items</span><Button variant="quiet" type="button" onClick={addItem}>+ Add item</Button></div><div className="package-item-editor">{draft.items.map((item, index) => <div className="package-item-row" key={item.id}><input className="input" aria-label={`Package item ${index + 1}`} value={item.content} onChange={(event) => update('items', draft.items.map((current, itemIndex) => itemIndex === index ? { ...current, content: event.target.value } : current))} /><Button variant="quiet" type="button" aria-label={`Move item ${index + 1} up`} disabled={index === 0} onClick={() => moveItem(index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label={`Move item ${index + 1} down`} disabled={index === draft.items.length - 1} onClick={() => moveItem(index, 1)}>↓</Button></div>)}</div></div></form>
}