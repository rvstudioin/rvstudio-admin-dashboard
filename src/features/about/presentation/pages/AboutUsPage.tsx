import { useEffect, useState, type FormEvent } from 'react'
import type { AboutHighlight, AboutPage as AboutPageModel, AboutPageDraft } from '../../domain/entities/AboutPage'
import { defaultAboutPage } from '../../domain/entities/AboutPage'
import { normalizeAboutImport, toAboutPayload } from '../../domain/usecases/AboutDataExchange'
import type { Person, PersonDraft } from '../../../people/domain/entities/Person'
import { appConfig } from '../../../../app/config/appConfig'
import { useRepositories } from '../../../../app/providers/repositoryContext'
import { downloadTextFile } from '../../../../shared/data/dataExchange'
import { Button } from '../../../../shared/ui/Button'
import { ContentEditor } from '../../../../shared/ui/ContentEditor'
import { DataExchangeDialog } from '../../../../shared/ui/DataExchangeDialog'
import { EmptyState } from '../../../../shared/ui/EmptyState'
import { ErrorState } from '../../../../shared/ui/ErrorState'
import { LoadingState } from '../../../../shared/ui/LoadingState'
import { StatusBadge } from '../../../../shared/ui/StatusBadge'

const emptyDraft = (order: number): PersonDraft => ({ name: '', slug: '', role: '', shortBio: '', bio: '', order, status: 'draft', socialLinks: {} })

/** Manages the About Us copy, highlights, and the team block shown with it. */
export function AboutUsPage() {
  const { aboutRepository, peopleRepository } = useRepositories()
  const [draft, setDraft] = useState<AboutPageDraft>({ ...defaultAboutPage })
  const [people, setPeople] = useState<Person[]>([])
  const [editingMember, setEditingMember] = useState<Person>()
  const [memberDraft, setMemberDraft] = useState<PersonDraft>(emptyDraft(1))
  const [showMemberForm, setShowMemberForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try { const [record, members] = await Promise.all([aboutRepository.get(), peopleRepository.list()]); applyRecord(record); setPeople(members); setError(null) }
    catch { setError('About content could not be loaded.') }
    finally { setLoading(false) }
  }
  /** Records saved before the payload fields existed are merged with defaults so the editor never sees gaps. */
  const withDefaults = (record: AboutPageModel): AboutPageDraft => ({ ...defaultAboutPage, ...record, paragraphs: record.paragraphs ?? [], highlights: record.highlights ?? [], team: { ...defaultAboutPage.team, ...record.team, memberIds: record.team?.memberIds ?? [] } })
  const applyRecord = (record: AboutPageModel) => setDraft(withDefaults(record))

  useEffect(() => {
    let active = true
    Promise.all([aboutRepository.get(), peopleRepository.list()])
      .then(([record, members]) => { if (!active) return; setDraft({ ...defaultAboutPage, ...record, paragraphs: record.paragraphs ?? [], highlights: record.highlights ?? [], team: { ...defaultAboutPage.team, ...record.team, memberIds: record.team?.memberIds ?? [] } }); setPeople(members) })
      .catch(() => active && setError('About content could not be loaded.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [aboutRepository, peopleRepository])

  const update = <Key extends keyof AboutPageDraft>(key: Key, value: AboutPageDraft[Key]) => setDraft((current) => ({ ...current, [key]: value }))
  const updateHighlight = (index: number, changes: Partial<AboutHighlight>) => update('highlights', draft.highlights.map((item, position) => position === index ? { ...item, ...changes } : item))
  const addHighlight = () => update('highlights', [...draft.highlights, { id: `highlight-${Date.now()}`, label: '', value: '', order: draft.highlights.length + 1 }])
  const moveHighlight = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= draft.highlights.length) return
    const next = [...draft.highlights]
    ;[next[index], next[target]] = [next[target], next[index]]
    update('highlights', next.map((item, position) => ({ ...item, order: position + 1 })))
  }

  const save = async (status?: AboutPageDraft['status']) => {
    setSaving(true)
    try { applyRecord(await aboutRepository.save({ ...draft, status: status ?? draft.status, highlights: draft.highlights.map((item, index) => ({ ...item, order: index + 1 })) })); setMessage(status === 'published' ? 'About page published.' : 'About page saved.') }
    catch { setError('About content could not be saved.') }
    finally { setSaving(false) }
  }

  const applyImport = async (payload: unknown) => {
    applyRecord(await aboutRepository.save(normalizeAboutImport(payload, appConfig.cloudinary.cloudName, draft)))
    setMessage('About content imported.')
    await load()
  }
  const exportJson = () => downloadTextFile('about.json', JSON.stringify(toAboutPayload(draft), null, 2), 'application/json')
  const updateParagraph = (index: number, value: string) => update('paragraphs', draft.paragraphs.map((entry, position) => position === index ? value : entry))
  const moveParagraph = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= draft.paragraphs.length) return
    const next = [...draft.paragraphs]
    ;[next[index], next[target]] = [next[target], next[index]]
    update('paragraphs', next)
  }

  const saveMember = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      if (editingMember) await peopleRepository.update(editingMember.id, memberDraft)
      else { const created = await peopleRepository.create(memberDraft); update('team', { ...draft.team, memberIds: [...draft.team.memberIds, created.id] }) }
      setShowMemberForm(false); setEditingMember(undefined); setMemberDraft(emptyDraft(people.length + 1)); setMessage('Team member saved.'); await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'The team member could not be saved.') }
    finally { setSaving(false) }
  }

  const removeMember = async (person: Person) => {
    if (!globalThis.confirm(`Delete ${person.name} from the team?`)) return
    try {
      await peopleRepository.delete(person.id)
      const remaining = draft.team.memberIds.filter((id) => id !== person.id)
      await aboutRepository.save({ ...draft, team: { ...draft.team, memberIds: remaining } })
      update('team', { ...draft.team, memberIds: remaining })
      setMessage(`${person.name} deleted.`)
      await load()
    } catch { setError('The team member could not be deleted.') }
  }

  const toggleMember = (person: Person, selected: boolean) => update('team', { ...draft.team, memberIds: selected ? [...draft.team.memberIds, person.id] : draft.team.memberIds.filter((id) => id !== person.id) })
  const moveMember = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= draft.team.memberIds.length) return
    const next = [...draft.team.memberIds]
    ;[next[index], next[target]] = [next[target], next[index]]
    update('team', { ...draft.team, memberIds: next })
  }

  if (loading) return <LoadingState label="Loading about content" />
  if (error) return <ErrorState message={error} onRetry={() => void load()} />

  const openMemberForm = (person?: Person) => {
    setEditingMember(person)
    setMemberDraft(person ? { ...person, socialLinks: { ...person.socialLinks } } : emptyDraft(people.length + 1))
    setShowMemberForm(true)
  }
  const updateMember = <Key extends keyof PersonDraft>(key: Key, value: PersonDraft[Key]) => setMemberDraft((current) => ({ ...current, [key]: value }))

  return <>
    <div className="page-heading">
      <div><p className="eyebrow">Studio</p><h1>About us</h1><p className="page-description">Own the about copy, studio highlights, and the team block published with it.</p>{message ? <p className="form-success" role="status">{message}</p> : null}</div>
      <div className="editor-actions"><Button variant="quiet" type="button" disabled={saving} onClick={() => void save()}>Save draft</Button><Button type="button" disabled={saving} onClick={() => void save('published')}>Publish</Button><Button variant="quiet" type="button" onClick={() => setShowImport(true)}>Import data</Button><Button variant="quiet" type="button" onClick={exportJson}>Export JSON</Button></div>
    </div>
    {showImport ? <DataExchangeDialog open title="Import about data" fieldSummary="Fields: aboutSection.eyebrow, headingLine1, headingEm, headingLine2, paragraphs[], stats[] (value, label), ctaLabel, ctaLink, imagePublicId, est." initialJson={JSON.stringify(toAboutPayload(draft), null, 2)} csvToJson={(rows) => ({ aboutSection: { ...toAboutPayload(draft).aboutSection as Record<string, unknown>, stats: rows.map((row) => ({ value: row.value, label: row.label })) } })} validate={(payload) => { const result = normalizeAboutImport(payload, appConfig.cloudinary.cloudName, draft); return `${result.paragraphs.length} paragraphs and ${result.highlights.length} stats ready to import.` }} onConfirm={applyImport} onClose={() => setShowImport(false)} /> : null}

    <section className="panel form-grid">
      <div className="panel-heading form-wide"><div><p className="eyebrow">Page copy</p><h2>About content</h2></div><StatusBadge tone={draft.status === 'published' ? 'published' : 'draft'}>{draft.status}</StatusBadge></div>
      <label className="field"><span className="field-label">Eyebrow</span><input className="input" value={draft.eyebrow} onChange={(event) => update('eyebrow', event.target.value)} /></label>
      <label className="field"><span className="field-label">Title</span><input className="input" value={draft.title} onChange={(event) => update('title', event.target.value)} required /></label>
      <label className="field"><span className="field-label">Heading line 1</span><input className="input" value={draft.headingLine1} onChange={(event) => update('headingLine1', event.target.value)} /></label>
      <label className="field"><span className="field-label">Heading emphasis</span><input className="input" value={draft.headingEm} onChange={(event) => update('headingEm', event.target.value)} /></label>
      <label className="field"><span className="field-label">Heading line 2</span><input className="input" value={draft.headingLine2} onChange={(event) => update('headingLine2', event.target.value)} /></label>
      <label className="field form-wide"><span className="field-label">Subtitle</span><input className="input" value={draft.subtitle} onChange={(event) => update('subtitle', event.target.value)} /></label>
      <div className="field form-wide"><div className="panel-heading"><span className="field-label">Paragraphs</span><Button variant="quiet" type="button" onClick={() => update('paragraphs', [...draft.paragraphs, ''])}>+ Add paragraph</Button></div>{draft.paragraphs.map((paragraph, index) => <div className="data-row" key={`paragraph-${index}`}><textarea className="input textarea" aria-label={`Paragraph ${index + 1}`} rows={3} value={paragraph} onChange={(event) => updateParagraph(index, event.target.value)} /><div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move paragraph up" disabled={index === 0} onClick={() => moveParagraph(index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move paragraph down" disabled={index === draft.paragraphs.length - 1} onClick={() => moveParagraph(index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => update('paragraphs', draft.paragraphs.filter((_, position) => position !== index))}>Remove</Button></div></div>)}</div>
      <div className="form-wide"><ContentEditor id="about-story" label="Story" value={draft.story} onChange={(story) => update('story', story)} rows={6} /></div>
      <label className="field"><span className="field-label">Mission</span><input className="input" value={draft.mission ?? ''} onChange={(event) => update('mission', event.target.value || undefined)} /></label>
      <label className="field"><span className="field-label">Vision</span><input className="input" value={draft.vision ?? ''} onChange={(event) => update('vision', event.target.value || undefined)} /></label>
      <label className="field"><span className="field-label">CTA label</span><input className="input" value={draft.ctaLabel ?? ''} onChange={(event) => update('ctaLabel', event.target.value || undefined)} /></label>
      <label className="field"><span className="field-label">CTA link</span><input className="input" value={draft.ctaLink ?? ''} onChange={(event) => update('ctaLink', event.target.value || undefined)} /></label>
      <label className="field"><span className="field-label">Established caption</span><input className="input" value={draft.est ?? ''} onChange={(event) => update('est', event.target.value || undefined)} /></label>
      <label className="field"><span className="field-label">Image public ID</span><input className="input" value={draft.imagePublicId ?? ''} onChange={(event) => update('imagePublicId', event.target.value || undefined)} /></label>
      <label className="field form-wide"><span className="field-label">Image URL</span><input className="input" value={draft.imageUrl ?? ''} onChange={(event) => update('imageUrl', event.target.value || undefined)} /></label>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h2>Highlights</h2><span className="panel-meta">{draft.highlights.length} entries</span></div><Button variant="quiet" type="button" onClick={addHighlight}>+ Add highlight</Button></div>
      {draft.highlights.length === 0 ? <EmptyState title="No highlights yet">Add a statistic such as years of experience.</EmptyState> : <div className="data-list">{draft.highlights.map((item, index) => <div className="data-row" key={item.id}>
        <label className="field"><span className="field-label">Value</span><input className="input" value={item.value} onChange={(event) => updateHighlight(index, { value: event.target.value })} /></label>
        <label className="field"><span className="field-label">Label</span><input className="input" value={item.label} onChange={(event) => updateHighlight(index, { label: event.target.value })} /></label>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move highlight up" disabled={index === 0} onClick={() => moveHighlight(index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move highlight down" disabled={index === draft.highlights.length - 1} onClick={() => moveHighlight(index, 1)}>↓</Button><Button variant="quiet" type="button" onClick={() => update('highlights', draft.highlights.filter((_, position) => position !== index))}>Remove</Button></div>
      </div>)}</div>}
    </section>

    <section className="panel">
      <div className="panel-heading"><div><p className="eyebrow">Team section</p><h2>{draft.team.title || 'Team'}</h2></div><Button variant="quiet" type="button" onClick={() => openMemberForm()}>+ Add team member</Button></div>
      <div className="form-grid">
        <label className="field"><span className="field-label">Team title</span><input className="input" value={draft.team.title} onChange={(event) => update('team', { ...draft.team, title: event.target.value })} /></label>
        <label className="field"><span className="field-label">Team subtitle</span><input className="input" value={draft.team.subtitle} onChange={(event) => update('team', { ...draft.team, subtitle: event.target.value })} /></label>
      </div>
      {showMemberForm ? <form className="panel form-grid" onSubmit={(event) => void saveMember(event)}>
        <div className="panel-heading form-wide"><div><p className="eyebrow">{editingMember ? 'Edit member' : 'New member'}</p><h3>{memberDraft.name || 'Team member'}</h3></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={() => { setShowMemberForm(false); setEditingMember(undefined) }}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save member'}</Button></div></div>
        <label className="field"><span className="field-label">Name</span><input className="input" value={memberDraft.name} onChange={(event) => updateMember('name', event.target.value)} required /></label>
        <label className="field"><span className="field-label">Slug</span><input className="input" value={memberDraft.slug} onChange={(event) => updateMember('slug', event.target.value)} required /></label>
        <label className="field"><span className="field-label">Role</span><input className="input" value={memberDraft.role} onChange={(event) => updateMember('role', event.target.value)} required /></label>
        <label className="field"><span className="field-label">Portrait media ID</span><input className="input" value={memberDraft.portraitMediaId ?? ''} onChange={(event) => updateMember('portraitMediaId', event.target.value || undefined)} /></label>
        <label className="field form-wide"><span className="field-label">Short bio</span><input className="input" value={memberDraft.shortBio} onChange={(event) => updateMember('shortBio', event.target.value)} /></label>
        <label className="field form-wide"><span className="field-label">Bio</span><textarea className="input textarea" rows={4} value={memberDraft.bio} onChange={(event) => updateMember('bio', event.target.value)} /></label>
        <label className="field"><span className="field-label">Instagram</span><input className="input" value={memberDraft.socialLinks?.instagram ?? ''} onChange={(event) => updateMember('socialLinks', { ...memberDraft.socialLinks, instagram: event.target.value || undefined })} /></label>
        <label className="field"><span className="field-label">LinkedIn</span><input className="input" value={memberDraft.socialLinks?.linkedin ?? ''} onChange={(event) => updateMember('socialLinks', { ...memberDraft.socialLinks, linkedin: event.target.value || undefined })} /></label>
      </form> : null}
      {people.length === 0 ? <EmptyState title="No team members yet">Add the first member to build the team block.</EmptyState> : <div className="data-list">{people.map((person) => <div className="data-row" key={person.id}>
        <label className="checkbox-field"><input type="checkbox" checked={draft.team.memberIds.includes(person.id)} onChange={(event) => toggleMember(person, event.target.checked)} /><span><strong>{person.name}</strong><div className="row-meta">{person.role}</div></span></label>
        <StatusBadge tone={person.status === 'published' ? 'published' : 'draft'}>{person.status}</StatusBadge>
        <div className="editor-actions">
          <Button variant="quiet" type="button" onClick={() => openMemberForm(person)}>Edit</Button>
          {person.status === 'published' ? <Button variant="quiet" type="button" onClick={() => void peopleRepository.archive(person.id).then(load)}>Archive</Button> : <Button variant="quiet" type="button" onClick={() => void peopleRepository.publish(person.id).then(load)}>Publish</Button>}
          <Button variant="quiet" type="button" onClick={() => void removeMember(person)}>Delete</Button>
        </div>
      </div>)}</div>}
      {draft.team.memberIds.length > 0 ? <div className="data-list">{draft.team.memberIds.map((id, index) => <div className="data-row" key={id}>
        <span>{people.find((person) => person.id === id)?.name ?? id}</span>
        <div className="editor-actions"><Button variant="quiet" type="button" aria-label="Move member up" disabled={index === 0} onClick={() => moveMember(index, -1)}>↑</Button><Button variant="quiet" type="button" aria-label="Move member down" disabled={index === draft.team.memberIds.length - 1} onClick={() => moveMember(index, 1)}>↓</Button></div>
      </div>)}</div> : null}
    </section>
  </>
}
