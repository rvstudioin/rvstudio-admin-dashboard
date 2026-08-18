import { useEffect, useState, type FormEvent } from 'react'
import type { Testimonial, TestimonialDraft, TestimonialStatus } from '../../domain/entities/Testimonial'
import { normalizeTestimonialsImport, testimonialCsvHeaders, testimonialsCsvToJson, toTestimonialsPayload } from '../../domain/usecases/TestimonialDataExchange'
import { useRepositories } from '../../../../app/providers/repositoryContext'
import { downloadTextFile, toCsv } from '../../../../shared/data/dataExchange'
import { Button } from '../../../../shared/ui/Button'
import { DataExchangeDialog } from '../../../../shared/ui/DataExchangeDialog'
import { EmptyState } from '../../../../shared/ui/EmptyState'
import { ErrorState } from '../../../../shared/ui/ErrorState'
import { LoadingState } from '../../../../shared/ui/LoadingState'
import { StatusBadge } from '../../../../shared/ui/StatusBadge'

type FormProps = { item?: Testimonial; order: number; saving: boolean; onSave: (draft: TestimonialDraft, id?: string) => Promise<void>; onClose: () => void }

function TestimonialForm({ item, order, saving, onSave, onClose }: FormProps) {
  const [draft, setDraft] = useState<TestimonialDraft>(() => ({ name: item?.name ?? '', role: item?.role ?? '', quote: item?.quote ?? '', sourceLabel: item?.sourceLabel, sourceUrl: item?.sourceUrl, rating: item?.rating, featured: item?.featured ?? false, order: item?.order ?? order, status: item?.status ?? 'draft' }))
  const update = <Key extends keyof TestimonialDraft>(key: Key, value: TestimonialDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  return <form className="panel form-grid" onSubmit={(event: FormEvent) => { event.preventDefault(); void onSave(draft, item?.id) }}>
    <div className="panel-heading form-wide"><div><p className="eyebrow">{item ? 'Edit testimonial' : 'New testimonial'}</p><h2>{item?.name || 'Testimonial details'}</h2></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save testimonial'}</Button></div></div>
    <label className="field"><span className="field-label">Name</span><input className="input" value={draft.name} onChange={(event) => update('name', event.target.value)} required /></label>
    <label className="field"><span className="field-label">Role or relationship</span><input className="input" value={draft.role} onChange={(event) => update('role', event.target.value)} /></label>
    <label className="field form-wide"><span className="field-label">Quote</span><textarea className="input textarea" rows={4} value={draft.quote} onChange={(event) => update('quote', event.target.value)} required /></label>
    <label className="field"><span className="field-label">Rating</span><select className="input" value={draft.rating ?? ''} onChange={(event) => update('rating', event.target.value ? Number(event.target.value) : undefined)}><option value="">No rating</option>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
    <label className="field"><span className="field-label">Source label</span><input className="input" value={draft.sourceLabel ?? ''} onChange={(event) => update('sourceLabel', event.target.value || undefined)} /></label>
    <label className="field"><span className="field-label">Source URL</span><input className="input" type="url" value={draft.sourceUrl ?? ''} onChange={(event) => update('sourceUrl', event.target.value || undefined)} /></label>
    <label className="field"><span className="field-label">Status</span><select className="input" value={draft.status} onChange={(event) => update('status', event.target.value as TestimonialStatus)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
    <label className="checkbox-field"><input type="checkbox" checked={draft.featured} onChange={(event) => update('featured', event.target.checked)} />Featured on the home page</label>
  </form>
}

/** Manages testimonials with moderation, ordering, filtering, and reviewed data exchange. */
export function TestimonialsPage() {
  const { testimonialRepository } = useRepositories()
  const [items, setItems] = useState<Testimonial[]>([])
  const [status, setStatus] = useState<TestimonialStatus | 'all'>('all')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'order' | 'recent' | 'az' | 'za'>('order')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Testimonial>()
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = async () => { setLoading(true); try { setItems(await testimonialRepository.list(status === 'all' ? undefined : status)); setError(null) } catch { setError('Testimonials could not be loaded.') } finally { setLoading(false) } }
  useEffect(() => {
    let active = true
    testimonialRepository.list(status === 'all' ? undefined : status)
      .then((result) => { if (active) setItems(result) })
      .catch(() => active && setError('Testimonials could not be loaded.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [testimonialRepository, status])

  const save = async (draft: TestimonialDraft, id?: string) => {
    setSaving(true)
    try { if (id) await testimonialRepository.update(id, draft); else await testimonialRepository.create(draft); setShowForm(false); setEditing(undefined); setMessage(`${draft.name} saved.`); await load() } finally { setSaving(false) }
  }
  const remove = async (item: Testimonial) => {
    if (!globalThis.confirm(`Delete the testimonial from ${item.name}?`)) return
    try { await testimonialRepository.delete(item.id); setMessage(`${item.name} deleted.`); await load() } catch { setError('The testimonial could not be deleted.') }
  }
  const applyImport = async (payload: unknown) => { const records = normalizeTestimonialsImport(payload); await testimonialRepository.importMany(records); setMessage(`${records.length} testimonials imported.`); await load() }
  const exportJson = () => downloadTextFile('testimonials.json', JSON.stringify(toTestimonialsPayload(items), null, 2), 'application/json')
  const exportCsv = () => downloadTextFile('testimonials.csv', toCsv(testimonialCsvHeaders, items.map((item) => ({ id: item.id, name: item.name, role: item.role, quote: item.quote, rating: item.rating ?? '', featured: item.featured, sourceLabel: item.sourceLabel ?? '', sourceUrl: item.sourceUrl ?? '', status: item.status }))), 'text/csv')

  if (loading) return <LoadingState label="Loading testimonials" />
  if (error) return <ErrorState message={error} onRetry={() => void load()} />

  const normalizedSearch = search.trim().toLowerCase()
  const filtered = items.filter((item) => [item.name, item.role, item.quote, item.sourceLabel ?? ''].join(' ').toLowerCase().includes(normalizedSearch) && (!featuredOnly || item.featured))
  const sorted = [...filtered].sort((first, second) => sort === 'az' ? first.name.localeCompare(second.name) : sort === 'za' ? second.name.localeCompare(first.name) : sort === 'recent' ? second.updatedAt.localeCompare(first.updatedAt) : first.order - second.order)
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const visible = sorted.slice((page - 1) * pageSize, page * pageSize)
  const move = async (item: Testimonial, direction: -1 | 1) => {
    const ordered = [...items].sort((first, second) => first.order - second.order)
    const index = ordered.findIndex((entry) => entry.id === item.id)
    const target = index + direction
    if (target < 0 || target >= ordered.length) return
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
    await testimonialRepository.reorder(ordered.map((entry) => entry.id))
    await load()
  }

  return <>
    <div className="page-heading">
      <div><p className="eyebrow">Social proof</p><h1>Testimonials</h1><p className="page-description">Collect, moderate, and order client quotes for the public site.</p>{message ? <p className="form-success" role="status">{message}</p> : null}</div>
      <div className="editor-actions"><Button type="button" onClick={() => { setEditing(undefined); setShowForm((current) => !current) }}>{showForm ? 'Close form' : '+ New testimonial'}</Button><Button variant="quiet" type="button" onClick={() => setShowImport(true)}>Import data</Button><Button variant="quiet" type="button" onClick={exportJson}>Export JSON</Button><Button variant="quiet" type="button" onClick={exportCsv}>Export CSV</Button></div>
    </div>
    {showImport ? <DataExchangeDialog open title="Import testimonials data" fieldSummary="Fields: testimonials[].id, name, quote, role, rating (1-5), featured, sourceLabel, sourceUrl, order, status. CSV columns: id, name, role, quote, rating, featured, sourceLabel, sourceUrl, status." initialJson={JSON.stringify(toTestimonialsPayload(items), null, 2)} csvToJson={testimonialsCsvToJson} validate={(payload) => `${normalizeTestimonialsImport(payload).length} testimonials ready to import.`} onConfirm={applyImport} onClose={() => setShowImport(false)} /> : null}
    {showForm || editing ? <TestimonialForm item={editing} order={items.length + 1} saving={saving} onSave={save} onClose={() => { setShowForm(false); setEditing(undefined) }} /> : null}
    <section className="panel">
      <div className="panel-heading">
        <div><h2>Testimonial list</h2><span className="panel-meta">{sorted.length} matching · Page {page} of {totalPages}</span></div>
        <div className="editor-actions">
          <select className="input compact-input" aria-label="Testimonial status" value={status} onChange={(event) => { setStatus(event.target.value as TestimonialStatus | 'all'); setPage(1) }}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select>
          <select className="input compact-input" aria-label="Testimonial sort" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}><option value="order">Manual order</option><option value="recent">Most recent</option><option value="az">Name A-Z</option><option value="za">Name Z-A</option></select>
          <select className="input compact-input" aria-label="Testimonial page size" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }}><option value={5}>5 per page</option><option value={10}>10 per page</option><option value={20}>20 per page</option></select>
        </div>
      </div>
      <label className="field"><span className="field-label">Search</span><input className="input" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Name, role, quote, or source" /></label>
      <label className="checkbox-field"><input type="checkbox" checked={featuredOnly} onChange={(event) => { setFeaturedOnly(event.target.checked); setPage(1) }} />Featured only</label>
      {visible.length === 0 ? <EmptyState title="No testimonials found">Add a testimonial or adjust the filters.</EmptyState> : <div className="data-list">{visible.map((item) => <div className="data-row" key={item.id}>
        <div><strong>{item.name}</strong><div className="row-meta">{item.role || 'Client'}{item.rating ? ` · ${item.rating}/5` : ''}{item.featured ? ' · featured' : ''}</div><p className="row-meta">{item.quote}</p></div>
        <StatusBadge tone={item.status === 'published' ? 'published' : 'draft'}>{item.status}</StatusBadge>
        <div className="editor-actions">
          <Button variant="quiet" type="button" aria-label={`Move ${item.name} up`} onClick={() => void move(item, -1)}>↑</Button>
          <Button variant="quiet" type="button" aria-label={`Move ${item.name} down`} onClick={() => void move(item, 1)}>↓</Button>
          <Button variant="quiet" type="button" onClick={() => { setEditing(item); setShowForm(false) }}>Edit</Button>
          {item.status === 'published' ? <Button variant="quiet" type="button" onClick={() => void testimonialRepository.archive(item.id).then(load)}>Archive</Button> : <Button variant="quiet" type="button" onClick={() => void testimonialRepository.publish(item.id).then(load)}>Publish</Button>}
          <Button variant="quiet" type="button" onClick={() => void remove(item)}>Delete</Button>
        </div>
      </div>)}</div>}
      <div className="pagination"><Button variant="quiet" type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button><span>Showing {visible.length} of {sorted.length}</span><Button variant="quiet" type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button></div>
    </section>
  </>
}
