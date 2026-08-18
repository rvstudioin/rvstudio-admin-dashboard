import { useEffect, useState } from 'react'
import type { ContactAddress, ContactDetailsDraft, ContactEmail, ContactPhone, ContactSocialLink } from '../../domain/entities/ContactDetails'
import { defaultContactDetails } from '../../domain/entities/ContactDetails'
import { useRepositories } from '../../../../app/providers/repositoryContext'
import { downloadTextFile } from '../../../../shared/data/dataExchange'
import { Button } from '../../../../shared/ui/Button'
import { DataExchangeDialog } from '../../../../shared/ui/DataExchangeDialog'
import { EmptyState } from '../../../../shared/ui/EmptyState'
import { ErrorState } from '../../../../shared/ui/ErrorState'
import { LoadingState } from '../../../../shared/ui/LoadingState'
import { StatusBadge } from '../../../../shared/ui/StatusBadge'

type Collection = 'emails' | 'phones' | 'addresses' | 'socialLinks'

/** Manages published contact details including multiple emails, phones, addresses, and social links. */
export function ContactDetailsPage() {
  const { contactRepository } = useRepositories()
  const [draft, setDraft] = useState<ContactDetailsDraft>({ ...defaultContactDetails })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [showImport, setShowImport] = useState(false)

  const load = async () => { setLoading(true); try { setDraft({ ...(await contactRepository.getDetails()) }); setError(null) } catch { setError('Contact details could not be loaded.') } finally { setLoading(false) } }
  useEffect(() => {
    let active = true
    contactRepository.getDetails()
      .then((details) => { if (active) setDraft({ ...details }) })
      .catch(() => active && setError('Contact details could not be loaded.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [contactRepository])

  const update = <Key extends keyof ContactDetailsDraft>(key: Key, value: ContactDetailsDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const updateEntry = (collection: Collection, index: number, changes: Record<string, unknown>) => setDraft((current) => ({ ...current, [collection]: current[collection].map((entry, position) => position === index ? { ...entry, ...changes } : entry) }))
  const removeEntry = (collection: Collection, index: number, label: string) => {
    if (!globalThis.confirm(`Delete ${label}?`)) return
    setDraft((current) => ({ ...current, [collection]: current[collection].filter((_, position) => position !== index).map((entry, position) => ({ ...entry, order: position + 1 })) }))
  }
  const moveEntry = (collection: Collection, index: number, direction: -1 | 1) => setDraft((current) => {
    const target = index + direction
    if (target < 0 || target >= current[collection].length) return current
    const next = [...current[collection]]
    ;[next[index], next[target]] = [next[target], next[index]]
    return { ...current, [collection]: next.map((entry, position) => ({ ...entry, order: position + 1 })) }
  })

  const addEmail = () => update('emails', [...draft.emails, { id: `email-${Date.now()}`, label: '', address: '', order: draft.emails.length + 1 } satisfies ContactEmail])
  const addPhone = () => update('phones', [...draft.phones, { id: `phone-${Date.now()}`, label: '', number: '', whatsapp: false, order: draft.phones.length + 1 } satisfies ContactPhone])
  const addAddress = () => update('addresses', [...draft.addresses, { id: `address-${Date.now()}`, label: '', line1: '', city: '', country: 'India', order: draft.addresses.length + 1 } satisfies ContactAddress])
  const addSocial = () => update('socialLinks', [...draft.socialLinks, { id: `social-${Date.now()}`, platform: '', label: '', url: '', order: draft.socialLinks.length + 1 } satisfies ContactSocialLink])

  const save = async (status?: ContactDetailsDraft['status']) => {
    setSaving(true)
    try { setDraft({ ...(await contactRepository.saveDetails({ ...draft, status: status ?? draft.status })) }); setMessage(status === 'published' ? 'Contact details published.' : 'Contact details saved.'); setError(null) }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Contact details could not be saved.') }
    finally { setSaving(false) }
  }
  const exportJson = () => downloadTextFile('contact-details.json', JSON.stringify({ contactDetails: draft }, null, 2), 'application/json')
  const applyImport = async (payload: unknown) => {
    const details = (payload as { contactDetails?: ContactDetailsDraft }).contactDetails
    if (!details) throw new Error('Import must contain a contactDetails object')
    setDraft({ ...(await contactRepository.saveDetails(details)) })
    setMessage('Contact details imported.')
    await load()
  }

  if (loading) return <LoadingState label="Loading contact details" />
  if (error && !saving) return <ErrorState message={error} onRetry={() => void load()} />

  return <>
    <div className="page-heading">
      <div><p className="eyebrow">Contact</p><h1>Contact details</h1><p className="page-description">Publish the studio contact information, locations, and social links.</p>{message ? <p className="form-success" role="status">{message}</p> : null}{error ? <p className="form-error" role="alert">{error}</p> : null}</div>
      <div className="editor-actions"><Button variant="quiet" type="button" disabled={saving} onClick={() => void save()}>Save draft</Button><Button type="button" disabled={saving} onClick={() => void save('published')}>Publish</Button><Button variant="quiet" type="button" onClick={() => setShowImport(true)}>Import data</Button><Button variant="quiet" type="button" onClick={exportJson}>Export JSON</Button></div>
    </div>
    {showImport ? <DataExchangeDialog open title="Import contact details" fieldSummary="Fields: contactDetails.businessName, tagline, hours, status, emails[] (label, address), phones[] (label, number, whatsapp), addresses[] (label, line1, line2, city, state, postalCode, country, mapUrl), socialLinks[] (platform, label, url)." initialJson={JSON.stringify({ contactDetails: draft }, null, 2)} csvToJson={(rows) => ({ contactDetails: { ...draft, socialLinks: rows.map((row, index) => ({ id: row.id || `social-${index + 1}`, platform: row.platform, label: row.label, url: row.url, order: index + 1 })) } })} validate={(payload) => { const details = (payload as { contactDetails?: ContactDetailsDraft }).contactDetails; if (!details) throw new Error('Import must contain a contactDetails object'); return `${details.emails?.length ?? 0} emails, ${details.phones?.length ?? 0} phones, ${details.addresses?.length ?? 0} addresses, ${details.socialLinks?.length ?? 0} social links ready to import.` }} onConfirm={applyImport} onClose={() => setShowImport(false)} /> : null}

    <section className="panel form-grid">
      <div className="panel-heading form-wide"><div><p className="eyebrow">Studio</p><h2>Business information</h2></div><StatusBadge tone={draft.status === 'published' ? 'published' : 'draft'}>{draft.status}</StatusBadge></div>
      <label className="field"><span className="field-label">Business name</span><input className="input" value={draft.businessName} onChange={(event) => update('businessName', event.target.value)} required /></label>
      <label className="field"><span className="field-label">Tagline</span><input className="input" value={draft.tagline ?? ''} onChange={(event) => update('tagline', event.target.value || undefined)} /></label>
      <label className="field form-wide"><span className="field-label">Opening hours</span><input className="input" value={draft.hours ?? ''} onChange={(event) => update('hours', event.target.value || undefined)} /></label>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h2>Email addresses</h2><span className="panel-meta">{draft.emails.length} entries</span></div><Button variant="quiet" type="button" onClick={addEmail}>+ Add email</Button></div>
      {draft.emails.length === 0 ? <EmptyState title="No email addresses">Add at least one contact email.</EmptyState> : <div className="data-list">{draft.emails.map((entry, index) => <div className="data-row" key={entry.id}>
        <label className="field"><span className="field-label">Label</span><input className="input" value={entry.label} onChange={(event) => updateEntry('emails', index, { label: event.target.value })} /></label>
        <label className="field"><span className="field-label">Address</span><input className="input" type="email" value={entry.address} onChange={(event) => updateEntry('emails', index, { address: event.target.value })} /></label>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move email up" disabled={index === 0} onClick={() => moveEntry('emails', index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move email down" disabled={index === draft.emails.length - 1} onClick={() => moveEntry('emails', index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => removeEntry('emails', index, entry.address || 'this email')}>Delete</Button></div>
      </div>)}</div>}
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h2>Phone numbers</h2><span className="panel-meta">{draft.phones.length} entries</span></div><Button variant="quiet" type="button" onClick={addPhone}>+ Add phone</Button></div>
      {draft.phones.length === 0 ? <EmptyState title="No phone numbers">Add a studio or booking number.</EmptyState> : <div className="data-list">{draft.phones.map((entry, index) => <div className="data-row" key={entry.id}>
        <label className="field"><span className="field-label">Label</span><input className="input" value={entry.label} onChange={(event) => updateEntry('phones', index, { label: event.target.value })} /></label>
        <label className="field"><span className="field-label">Number</span><input className="input" value={entry.number} onChange={(event) => updateEntry('phones', index, { number: event.target.value })} /></label>
        <label className="checkbox-field"><input type="checkbox" checked={entry.whatsapp} onChange={(event) => updateEntry('phones', index, { whatsapp: event.target.checked })} />WhatsApp</label>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move phone up" disabled={index === 0} onClick={() => moveEntry('phones', index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move phone down" disabled={index === draft.phones.length - 1} onClick={() => moveEntry('phones', index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => removeEntry('phones', index, entry.number || 'this number')}>Delete</Button></div>
      </div>)}</div>}
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h2>Addresses</h2><span className="panel-meta">{draft.addresses.length} entries</span></div><Button variant="quiet" type="button" onClick={addAddress}>+ Add address</Button></div>
      {draft.addresses.length === 0 ? <EmptyState title="No addresses">Add the studio location.</EmptyState> : <div className="data-list">{draft.addresses.map((entry, index) => <div className="data-row" key={entry.id}>
        <div className="form-grid">
          <label className="field"><span className="field-label">Label</span><input className="input" value={entry.label} onChange={(event) => updateEntry('addresses', index, { label: event.target.value })} /></label>
          <label className="field"><span className="field-label">Address line 1</span><input className="input" value={entry.line1} onChange={(event) => updateEntry('addresses', index, { line1: event.target.value })} /></label>
          <label className="field"><span className="field-label">Address line 2</span><input className="input" value={entry.line2 ?? ''} onChange={(event) => updateEntry('addresses', index, { line2: event.target.value || undefined })} /></label>
          <label className="field"><span className="field-label">City</span><input className="input" value={entry.city} onChange={(event) => updateEntry('addresses', index, { city: event.target.value })} /></label>
          <label className="field"><span className="field-label">State</span><input className="input" value={entry.state ?? ''} onChange={(event) => updateEntry('addresses', index, { state: event.target.value || undefined })} /></label>
          <label className="field"><span className="field-label">Postal code</span><input className="input" value={entry.postalCode ?? ''} onChange={(event) => updateEntry('addresses', index, { postalCode: event.target.value || undefined })} /></label>
          <label className="field"><span className="field-label">Country</span><input className="input" value={entry.country} onChange={(event) => updateEntry('addresses', index, { country: event.target.value })} /></label>
          <label className="field"><span className="field-label">Map URL</span><input className="input" type="url" value={entry.mapUrl ?? ''} onChange={(event) => updateEntry('addresses', index, { mapUrl: event.target.value || undefined })} /></label>
        </div>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move address up" disabled={index === 0} onClick={() => moveEntry('addresses', index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move address down" disabled={index === draft.addresses.length - 1} onClick={() => moveEntry('addresses', index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => removeEntry('addresses', index, entry.label || entry.city || 'this address')}>Delete</Button></div>
      </div>)}</div>}
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h2>Social links</h2><span className="panel-meta">{draft.socialLinks.length} entries</span></div><Button variant="quiet" type="button" onClick={addSocial}>+ Add social link</Button></div>
      {draft.socialLinks.length === 0 ? <EmptyState title="No social links">Add Instagram, Facebook, YouTube, or any other profile.</EmptyState> : <div className="data-list">{draft.socialLinks.map((entry, index) => <div className="data-row" key={entry.id}>
        <label className="field"><span className="field-label">Platform</span><input className="input" value={entry.platform} onChange={(event) => updateEntry('socialLinks', index, { platform: event.target.value })} placeholder="instagram" /></label>
        <label className="field"><span className="field-label">Label</span><input className="input" value={entry.label} onChange={(event) => updateEntry('socialLinks', index, { label: event.target.value })} /></label>
        <label className="field"><span className="field-label">URL</span><input className="input" type="url" value={entry.url} onChange={(event) => updateEntry('socialLinks', index, { url: event.target.value })} /></label>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move social link up" disabled={index === 0} onClick={() => moveEntry('socialLinks', index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move social link down" disabled={index === draft.socialLinks.length - 1} onClick={() => moveEntry('socialLinks', index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => removeEntry('socialLinks', index, entry.label || entry.platform || 'this link')}>Delete</Button></div>
      </div>)}</div>}
    </section>
  </>
}
