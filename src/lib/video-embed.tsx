import React from 'react'

/** YouTube video id from watch?v=, youtu.be/, /embed/, /shorts/ URLs; '' when the URL is not YouTube. */
export function getYouTubeId(url: string): string {
  if (typeof url !== 'string' || !(url.includes('youtube.com') || url.includes('youtu.be'))) return ''
  try {
    // параметры в любом порядке
    if (url.includes('youtube.com/watch')) return new URL(url).searchParams.get('v') || ''
    if (url.includes('youtu.be/')) return url.split('youtu.be/').pop()?.split('?')[0] || ''
    if (url.includes('youtube.com/embed/')) return url.split('youtube.com/embed/').pop()?.split('?')[0] || ''
    if (url.includes('youtube.com/shorts/')) return url.split('/shorts/').pop()?.split('?')[0] || ''
  } catch {
    // malformed URL — the caller falls back to a plain <video>
  }
  return ''
}

/**
 * Resolve a Vimeo / YouTube / direct video URL into an embeddable element.
 * Single source of truth — used by the classic course page and the course
 * landing template (previously two diverging copies).
 *
 * `autoplay` is for players mounted in response to a click on a custom cover:
 * without it the visitor has to press play twice.
 */
export function getVideoEmbed(
  url: string,
  className = 'w-full h-full',
  opts: { autoplay?: boolean } = {},
): React.ReactNode {
  // не строка = мусор в сохранённых данных; .includes на нём уронил бы страницу
  if (!url || typeof url !== 'string') return null
  const autoplay = !!opts.autoplay

  // Vimeo: https://vimeo.com/123456789
  if (url.includes('vimeo.com')) {
    const id = url.replace(/https?:\/\/(www\.)?vimeo\.com\//, '').split('?')[0].split('/')[0]
    if (id) {
      return (
        <iframe
          src={`https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1' : ''}`}
          className={className}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title="Video"
        />
      )
    }
  }

  const youTubeId = getYouTubeId(url)
  if (youTubeId) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${youTubeId}${autoplay ? '?autoplay=1&rel=0' : ''}`}
        className={className}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="Video"
      />
    )
  }

  // Direct video file
  return <video src={url} controls playsInline autoPlay={autoplay} className={`${className} object-contain`} />
}
