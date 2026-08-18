/** Resolves a YouTube watch or Shorts URL to an embeddable player URL. */
export function youtubeEmbedUrl(url: string): string {
  const videoId = youtubeVideoId(url)
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url
}

/** Resolves a Vimeo URL to an embeddable player URL. */
export function vimeoEmbedUrl(url: string): string {
  const videoId = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)?.[1]
  return videoId ? `https://player.vimeo.com/video/${videoId}` : url
}

/** Resolves a YouTube URL to its stable thumbnail URL. */
export function youtubeThumbnailUrl(url: string): string | undefined {
  const videoId = youtubeVideoId(url)
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : undefined
}

function youtubeVideoId(url: string): string | undefined {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=|embed\/))([^?&#/]+)/i)?.[1]
}