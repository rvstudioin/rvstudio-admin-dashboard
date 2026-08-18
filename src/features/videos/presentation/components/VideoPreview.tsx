import type { MediaAsset } from '../../../media/domain/entities/MediaAsset'
import type { Video } from '../../domain/entities/Video'
import { vimeoEmbedUrl, youtubeEmbedUrl } from './videoUrls'

type VideoPreviewProps = {
  video: Video
  media?: MediaAsset
}

/** Renders playable external or Cloudinary video media with a useful thumbnail fallback. */
export function VideoPreview({ video, media }: VideoPreviewProps) {
  if (video.source.type === 'cloudinary') return <video className="video-preview-player" controls preload="metadata" poster={media?.thumbnailUrl} src={video.source.url} aria-label={video.title} />
  if (video.source.provider === 'youtube') return <iframe className="video-preview-player video-preview-embed" src={youtubeEmbedUrl(video.source.url)} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
  if (video.source.provider === 'vimeo') return <iframe className="video-preview-player video-preview-embed" src={vimeoEmbedUrl(video.source.url)} title={video.title} loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
  return <a className="video-preview-link" href={video.source.url} target="_blank" rel="noreferrer">Open video</a>
}

