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

export function buildYouTubeEmbedUrl(videoId: string, startSeconds = 0, endSeconds = 0): string {
  const start = Math.max(0, Math.floor(startSeconds));
  // enablejsapi lets the invitation control playback with postMessage.
  const params = new URLSearchParams({ enablejsapi: '1', playsinline: '1', controls: '0', rel: '0', start: String(start), origin: window.location.origin });
  if (endSeconds > start) params.set('end', String(Math.floor(endSeconds)));
  return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?' + params.toString();
}
