export const MAX_YOUTUBE_SECONDS = 24 * 60 * 60;

export function parseYouTubeVideoId(value: string): string | null {
  if (!value.trim()) return null;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      const parts = url.pathname.split('/').filter(Boolean);
      if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else if (['embed', 'shorts', 'live', 'v'].includes(parts[0] || '')) id = parts[1] || '';
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function buildYouTubeEmbedUrl(videoId: string, startSeconds = 0, endSeconds = 0, autoplay = false): string {
  const params = new URLSearchParams({ playsinline: '1', rel: '0', start: String(Math.max(0, Math.floor(startSeconds))) });
  if (endSeconds > 0) params.set('end', String(Math.max(Math.floor(startSeconds) + 1, Math.floor(endSeconds))));
  if (autoplay) params.set('autoplay', '1');
  return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?' + params.toString();
}
