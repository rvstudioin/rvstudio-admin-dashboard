import type { MediaAsset } from '../../../media/domain/entities/MediaAsset'
import type { CarouselDraft } from '../../domain/entities/Carousel'
import { sanitizeHtml } from '../../../../shared/ui/contentSanitizer'

/** Renders a live Carousel background and aligned overlay copy during editing. */
export function CarouselPreview({ draft, media }: { draft: CarouselDraft; media: MediaAsset[] }) {
  const mediaId = draft.source.type === 'media' ? draft.source.mediaId : undefined
  const asset = mediaId ? media.find((item) => item.id === mediaId) : undefined
  const background = asset?.secureUrl ?? (draft.source.type === 'external' ? draft.source.url : '')
  return <section className="carousel-live-preview" aria-label="Carousel live preview" style={{ backgroundImage: background ? `linear-gradient(90deg, rgba(12, 16, 13, 0.72), rgba(12, 16, 13, 0.16)), url(${background})` : undefined }}><div className={`carousel-overlay carousel-overlay-${draft.overlayAlignment}`}><span className="eyebrow">{draft.keyword || 'Carousel preview'}</span><h2>{draft.title || 'Your carousel title'}</h2>{draft.subtitle ? <p className="carousel-preview-subtitle">{draft.subtitle}</p> : null}<div className="carousel-preview-description" dangerouslySetInnerHTML={{ __html: sanitizeHtml(draft.description || '<p>Add a description to preview it here.</p>') }} />{draft.ctaLabel ? <span className="button button-primary">{draft.ctaLabel}</span> : null}</div>{!background ? <p className="carousel-preview-empty">Select media or enter an external image URL.</p> : null}</section>
}
