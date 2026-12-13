import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { buildYouTubeEmbedUrl } from '../lib/youtube';

export type YouTubeAudioHandle = { play: () => void; pause: () => void };
type Props = { videoId: string; start: number; end: number; onPlayingChange: (playing: boolean) => void };

/** Plays a YouTube video's sound while keeping the player off screen. */
const YouTubeAudio = forwardRef<YouTubeAudioHandle, Props>(function YouTubeAudio({ videoId, start, end, onPlayingChange }, ref) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const wantsPlay = useRef(false);

  const send = (func: string, args: unknown[] = []) =>
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');

  useImperativeHandle(ref, () => ({
    play: () => { wantsPlay.current = true; send('playVideo'); },
    pause: () => { wantsPlay.current = false; send('pauseVideo'); },
  }), []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow || typeof event.data !== 'string') return;
      let data: { event?: string; info?: { playerState?: number } | null };
      try { data = JSON.parse(event.data); } catch { return; }
      if (data.event === 'onReady' && wantsPlay.current) send('playVideo');
      const state = data.info?.playerState;
      if (state === 1) onPlayingChange(true);
      if (state === 2) onPlayingChange(false);
      // Loop the chosen clip.
      if (state === 0 && wantsPlay.current) { send('seekTo', [start, true]); send('playVideo'); }
    };
    window.addEventListener('message', onMessage);
    return () => { window.removeEventListener('message', onMessage); onPlayingChange(false); };
  }, [videoId, start, end]);

  return <iframe
    ref={frameRef}
    src={buildYouTubeEmbedUrl(videoId, start, end)}
    title="Wedding background music"
    allow="autoplay; encrypted-media"
    referrerPolicy="strict-origin-when-cross-origin"
    aria-hidden="true"
    tabIndex={-1}
    style={{ position: 'fixed', left: -9999, top: 0, width: 200, height: 200, border: 0, opacity: 0, pointerEvents: 'none' }}
    onLoad={() => {
      frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
      if (wantsPlay.current) send('playVideo');
    }}
  />;
});

export default YouTubeAudio;
