import { useEffect, useState } from 'react'
import type { HomePage, HomeSection } from '../../domain/entities/HomePage'
import { useRepositories } from '../../../../app/providers/repositoryContext'
import { Button } from '../../../../shared/ui/Button'
import { ErrorState } from '../../../../shared/ui/ErrorState'
import { LoadingState } from '../../../../shared/ui/LoadingState'
import { HomeSectionEditor } from '../components/HomeSectionEditor'

/** Provides a focused editor for existing Home sections and draft publishing. */
export function HomeSectionsPage() {
  const { homeRepository } = useRepositories()
  const [page, setPage] = useState<HomePage>()
  const [editing, setEditing] = useState<HomeSection>()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { let active = true; homeRepository.get().then((result) => active && setPage(result)).catch(() => active && setError('Home sections could not be loaded.')); return () => { active = false } }, [homeRepository])
  const saveSection = async (section: HomeSection) => { if (!page) return; setPage(await homeRepository.saveDraft(page.sections.map((item) => item.id === section.id ? section : item))); setEditing(undefined) }
  const publish = async () => { setPage(await homeRepository.publish()) }

  if (!page && !error) return <LoadingState label="Loading Home sections" />
  if (error || !page) return <ErrorState message={error ?? 'Home sections are unavailable.'} />
  return <><div className="page-heading"><div><p className="eyebrow">Home content</p><h1>Edit sections</h1><p className="page-description">Edit the sections already used by the homepage, then save a draft or publish the composition.</p></div><div className="editor-actions"><Button variant="quiet" type="button" onClick={() => void homeRepository.saveDraft(page.sections).then(setPage)}>Save draft</Button><Button type="button" onClick={() => void publish()}>Publish</Button></div></div>{editing ? <HomeSectionEditor section={editing} order={editing.order} onSave={(section) => void saveSection(section)} onClose={() => setEditing(undefined)} /> : null}<section className="panel data-list">{page.sections.sort((first, second) => first.order - second.order).map((section) => <div className="data-row" key={section.id}><div><strong>{section.title}</strong><div className="row-meta">{section.type} · {section.enabled ? 'enabled' : 'disabled'}</div></div><Button variant="quiet" type="button" onClick={() => setEditing(section)}>Edit section</Button></div>)}</section></>
}