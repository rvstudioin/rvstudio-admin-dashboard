import { Link } from 'react-router-dom'
import { useAppContext } from '../../../../app/providers/appContext'

type CreationOption = {
  label: string
  description: string
  path: string
  permission: Parameters<ReturnType<typeof useAppContext>['can']>[0]
}

const creationOptions: CreationOption[] = [
  { label: 'Portfolio story', description: 'Build a gallery-led project with SEO and publishing controls.', path: '/portfolio', permission: 'portfolio.read' },
  { label: 'Blog article', description: 'Write an editorial story and connect it to studio work.', path: '/blog', permission: 'blog.read' },
  { label: 'Service or package', description: 'Shape an offering, pricing, and flexible package contents.', path: '/services', permission: 'services.read' },
  { label: 'Video', description: 'Add a hosted or external film with relationships and metadata.', path: '/videos', permission: 'videos.read' },
  { label: 'People profile', description: 'Create a team profile with portrait and social links.', path: '/people', permission: 'people.read' },
  { label: 'Home composition', description: 'Arrange the public homepage and its reusable sections.', path: '/home', permission: 'home.read' },
]

/** Lists permission-aware entry points for creating mock-backed studio content. */
export function CreateContentPage() {
  const { can } = useAppContext()
  const availableOptions = creationOptions.filter((option) => can(option.permission))

  return <section className="content-grid create-content-page" aria-labelledby="create-content-heading">
    <div className="page-heading create-content-heading">
      <div><p className="eyebrow">Creation hub</p><h1 id="create-content-heading">Create content</h1><p className="page-description">Choose a workspace and start a draft without losing the context of the public experience.</p></div>
    </div>
    {availableOptions.map((option) => <Link className="panel create-content-option" to={option.path} key={option.path}><span className="eyebrow">New</span><h2>{option.label}</h2><p className="page-description">{option.description}</p><span className="text-link">Open workspace</span></Link>)}
  </section>
}