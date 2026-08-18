import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Package, PackageDraft, PackagesSectionConfig, PackageStatus, PricingType } from '../../domain/entities/Package'
import type { Service } from '../../domain/entities/Service'
import { defaultPackagesSection } from '../../domain/entities/Package'
import { normalizePackagesImport, packagesCsvHeaders, packagesCsvToJson, toPackagesPayload } from '../../domain/usecases/PackageDataExchange'
import { useRepositories } from '../../../../app/providers/repositoryContext'
import { downloadTextFile, toCsv } from '../../../../shared/data/dataExchange'
import { Button } from '../../../../shared/ui/Button'
import { DataExchangeDialog } from '../../../../shared/ui/DataExchangeDialog'
import { EmptyState } from '../../../../shared/ui/EmptyState'
import { ErrorState } from '../../../../shared/ui/ErrorState'
import { LoadingState } from '../../../../shared/ui/LoadingState'
import { StatusBadge } from '../../../../shared/ui/StatusBadge'
import { PackageEditor } from '../components/PackageEditor'

/** Manages the public packages section copy and reviews every package across services. */
export function PackagesPage() {
  const { serviceRepository } = useRepositories()
  const [packages, setPackages] = useState<Package[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [section, setSection] = useState<PackagesSectionConfig>({ ...defaultPackagesSection })
  const [status, setStatus] = useState<PackageStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Package>()
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [items, serviceList, config] = await Promise.all([serviceRepository.listAllPackages(), serviceRepository.list(), serviceRepository.getPackagesSectionConfig()])
      setPackages(items)
      setServices(serviceList)
      setSection(config)
      setError(null)
    } catch {
      setError('Packages could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [serviceRepository])

  useEffect(() => {
    let active = true
    Promise.all([serviceRepository.listAllPackages(), serviceRepository.list(), serviceRepository.getPackagesSectionConfig()])
      .then(([items, serviceList, config]) => { if (!active) return; setPackages(items); setServices(serviceList); setSection(config) })
      .catch(() => active && setError('Packages could not be loaded.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [serviceRepository])

  const saveSection = async () => {
    try { setSection(await serviceRepository.savePackagesSectionConfig(section)); setMessage('Packages section saved.') }
    catch { setError('Packages section could not be saved.') }
  }

  const savePackage = async (draft: Parameters<typeof serviceRepository.updatePackage>[1], id: string) => {
    setSaving(true)
    try { await serviceRepository.updatePackage(id, draft); setEditing(undefined); await load() } finally { setSaving(false) }
  }

  const createPackage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const contents = String(form.get('items') ?? '').split('\n').map((entry) => entry.trim()).filter(Boolean)
    const draft: PackageDraft = {
      serviceId: String(form.get('serviceId') ?? ''),
      name: String(form.get('name') ?? ''),
      slug: String(form.get('slug') ?? ''),
      description: String(form.get('description') ?? ''),
      currency: String(form.get('currency') ?? 'INR'),
      pricingType: String(form.get('pricingType') ?? 'custom-quote') as PricingType,
      price: form.get('price') ? Number(form.get('price')) : undefined,
      items: contents.map((content, index) => ({ id: `item-${Date.now()}-${index}`, content, order: index + 1 })),
      status: 'draft',
    }
    setSaving(true)
    try { await serviceRepository.createPackage(draft); setShowForm(false); setMessage(`${draft.name} created.`); await load() } finally { setSaving(false) }
  }

  const removePackage = async (item: Package) => {
    if (!globalThis.confirm(`Delete ${item.name}? This cannot be undone.`)) return
    try { await serviceRepository.deletePackage(item.id); setMessage(`${item.name} deleted.`); await load() } catch { setError('The package could not be deleted.') }
  }

  const applyImport = async (payload: unknown) => {
    const imported = normalizePackagesImport(payload, services)
    await serviceRepository.importManyPackages(imported.packages)
    await serviceRepository.savePackagesSectionConfig(imported.section)
    setMessage(`${imported.packages.length} packages imported.`)
    await load()
  }

  if (loading) return <LoadingState label="Loading packages" />
  if (error) return <ErrorState message={error} onRetry={() => void load()} />

  const serviceTitle = (serviceId: string) => services.find((service) => service.id === serviceId)?.title ?? 'Unassigned service'
  const normalizedSearch = search.trim().toLowerCase()
  const visible = packages.filter((item) => {
    const haystack = [item.name, item.description, item.items.map((entry) => entry.content).join(' '), serviceTitle(item.serviceId)].join(' ').toLowerCase()
    return (!normalizedSearch || haystack.includes(normalizedSearch)) && (status === 'all' || item.status === status)
  })
  const exportJson = () => downloadTextFile('packages.json', JSON.stringify(toPackagesPayload(packages, services, section), null, 2), 'application/json')
  const exportCsv = () => downloadTextFile('packages.csv', toCsv(packagesCsvHeaders, packages.map((item) => ({ id: item.id, serviceId: services.find((service) => service.id === item.serviceId)?.slug ?? item.serviceId, name: item.name, slug: item.slug, description: item.description, pricingType: item.pricingType, price: item.price ?? '', currency: item.currency, validity: item.validity ?? '', terms: item.terms ?? '', items: [...item.items].sort((first, second) => first.order - second.order).map((entry) => entry.content).join(' | '), status: item.status }))), 'text/csv')

  return <>
    <div className="page-heading">
      <div><p className="eyebrow">Services</p><h1>Packages</h1><p className="page-description">Edit the public packages section copy and manage every package created across services.</p>{message ? <p className="form-success" role="status">{message}</p> : null}</div>
      <div className="editor-actions"><Button type="button" onClick={() => setShowForm((current) => !current)}>{showForm ? 'Close form' : '+ Add package'}</Button><Button variant="quiet" type="button" onClick={() => setShowImport(true)}>Import data</Button><Button variant="quiet" type="button" onClick={exportJson}>Export JSON</Button><Button variant="quiet" type="button" onClick={exportCsv}>Export CSV</Button></div>
    </div>
    {showImport ? <DataExchangeDialog open title="Import packages data" fieldSummary="Fields: packages[].id, serviceId (service ID or slug), name, slug, description, pricingType (fixed, starting-from, custom-quote), price, currency, validity, terms, items[], status, and packagesSection title, subtitle. CSV columns: id, serviceId, name, slug, description, pricingType, price, currency, validity, terms, items (pipe separated), status." initialJson={JSON.stringify(toPackagesPayload(packages, services, section), null, 2)} csvToJson={(rows) => packagesCsvToJson(rows, section)} validate={(payload) => `${normalizePackagesImport(payload, services).packages.length} packages ready to import.`} onConfirm={applyImport} onClose={() => setShowImport(false)} /> : null}
    {showForm ? <form className="panel form-grid" onSubmit={(event) => void createPackage(event)}>
      <div className="panel-heading form-wide"><div><p className="eyebrow">Package details</p><h2>New package</h2></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={() => setShowForm(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save draft'}</Button></div></div>
      <label className="field"><span className="field-label">Service</span><select className="input" name="serviceId" required defaultValue={services[0]?.id ?? ''}>{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select></label>
      <label className="field"><span className="field-label">Name</span><input className="input" name="name" required /></label>
      <label className="field"><span className="field-label">Slug</span><input className="input" name="slug" required /></label>
      <label className="field"><span className="field-label">Pricing</span><select className="input" name="pricingType" defaultValue="custom-quote"><option value="fixed">Fixed</option><option value="starting-from">Starting from</option><option value="custom-quote">Custom quote</option></select></label>
      <label className="field"><span className="field-label">Price</span><input className="input" name="price" type="number" min="0" /></label>
      <label className="field"><span className="field-label">Currency</span><input className="input" name="currency" defaultValue="INR" required /></label>
      <label className="field form-wide"><span className="field-label">Description</span><textarea className="input" name="description" rows={3} required /></label>
      <label className="field form-wide"><span className="field-label">Package items</span><textarea className="input" name="items" rows={4} placeholder="One item per line" /></label>
    </form> : null}
    <section className="panel form-grid">
      <div className="panel-heading form-wide"><div><p className="eyebrow">Section settings</p><h2>Packages section</h2></div><Button type="button" onClick={() => void saveSection()}>Save section</Button></div>
      <label className="field"><span className="field-label">Title</span><input className="input" value={section.title} onChange={(event) => setSection((current) => ({ ...current, title: event.target.value }))} /></label>
      <label className="field"><span className="field-label">Subtitle</span><input className="input" value={section.subtitle} onChange={(event) => setSection((current) => ({ ...current, subtitle: event.target.value }))} /></label>
    </section>
    <section className="panel">
      <div className="panel-heading">
        <div><h2>All packages</h2><span className="panel-meta">{visible.length} of {packages.length} packages</span></div>
        <select className="input compact-input" aria-label="Package status" value={status} onChange={(event) => setStatus(event.target.value as PackageStatus | 'all')}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select>
      </div>
      <label className="field"><span className="field-label">Search</span><input className="input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Package name, description, item, or service" /></label>
      {editing ? <PackageEditor packageItem={editing} saving={saving} onSave={savePackage} onClose={() => setEditing(undefined)} /> : null}
      {visible.length === 0 ? <EmptyState title="No packages found">Create packages from a service in the Services workspace.</EmptyState> : <div className="package-list">{visible.map((item) => <article className="package-card" key={item.id}>
        <div className="panel-heading"><div><h3>{item.name}</h3><span className="panel-meta">{serviceTitle(item.serviceId)} · {item.pricingType === 'fixed' ? `${item.currency} ${item.price?.toLocaleString()}` : item.pricingType} · {item.items.length} items</span></div><StatusBadge tone={item.status === 'published' ? 'published' : 'draft'}>{item.status}</StatusBadge></div>
        <p>{item.description}</p>
        <div className="editor-actions"><Button variant="quiet" type="button" onClick={() => setEditing(item)}>Edit</Button>{item.status === 'published' ? <Button variant="quiet" type="button" onClick={() => void serviceRepository.archivePackage(item.id).then(load)}>Archive</Button> : <Button variant="quiet" type="button" onClick={() => void serviceRepository.publishPackage(item.id).then(load)}>Publish</Button>}<Button variant="quiet" type="button" onClick={() => void removePackage(item)}>Delete</Button></div>
      </article>)}</div>}
    </section>
  </>
}
