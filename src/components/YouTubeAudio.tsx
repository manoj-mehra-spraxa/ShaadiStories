import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { buildYouTubeEmbedUrl } from '../lib/youtube';

export type YouTubeAudioHandle = { play: () => void; pause: () => void; seek: (seconds: number) => void };
type Props = {
  videoId: string;
  start: number;
  end: number; // 0 = play to the end of the video
  onPlayingChange: (playing: boolean) => void;
  onTime?: (current: number) => void;
  onDuration?: (duration: number) => void;
  onError?: () => void;
};

/** Plays a YouTube video's sound, looping the chosen clip, with the player kept off screen. */
const YouTubeAudio = forwardRef<YouTubeAudioHandle, Props>(function YouTubeAudio(props, ref) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const wantsPlay = useRef(false);
  const time = useRef(0);
  const lastSeek = useRef(0);
  const src = useMemo(() => buildYouTubeEmbedUrl(props.videoId), [props.videoId]);

  const post = (message: object) => frameRef.current?.contentWindow?.postMessage(JSON.stringify(message), '*');
  const send = (func: string, args: unknown[] = []) => post({ event: 'command', func, args });
  const seek = (seconds: number) => {
    time.current = seconds;
    lastSeek.current = Date.now();
    send('seekTo', [seconds, true]);
  };
  const play = () => {
    wantsPlay.current = true;
    const { start, end } = latest.current;
    if (time.current < start || (end > start && time.current >= end)) seek(start);
    send('playVideo');
  };

  useImperativeHandle(ref, () => ({
    play,
    pause: () => { wantsPlay.current = false; send('pauseVideo'); },
    seek,
  }), []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow || typeof event.data !== 'string') return;
      let data: { event?: string; info?: { playerState?: number; currentTime?: number; duration?: number } | null };
      try { data = JSON.parse(event.data); } catch { return; }
      if (data.event === 'onError') { latest.current.onError?.(); return; }
      if (data.event === 'onReady' && wantsPlay.current) play();
      const { playerState, currentTime, duration } = data.info || {};
      const { start, end, onPlayingChange, onTime, onDuration } = latest.current;
      if (duration) onDuration?.(duration);
      if (typeof currentTime === 'number') {
        time.current = currentTime;
        onTime?.(currentTime);
        const outside = currentTime < start - 2 || (end > start && currentTime >= end);
        if (wantsPlay.current && outside && Date.now() - lastSeek.current > 1500) seek(start);
      }
      if (playerState === 1) onPlayingChange(true);
      if (playerState === 2) onPlayingChange(false);
      if (playerState === 0 && wantsPlay.current) { seek(start); send('playVideo'); }
    };
    window.addEventListener('message', onMessage);
    return () => { window.removeEventListener('message', onMessage); latest.current.onPlayingChange(false); };
  }, [src]);

  return <iframe
    ref={frameRef}
    src={src}
    title="Wedding background music"
    allow="autoplay; encrypted-media"
    referrerPolicy="strict-origin-when-cross-origin"
    aria-hidden="true"
    tabIndex={-1}
    style={{ position: 'fixed', left: -9999, top: 0, width: 200, height: 200, border: 0, opacity: 0, pointerEvents: 'none' }}
    onLoad={() => {
      post({ event: 'listening' });
      send('addEventListener', ['onError']);
      if (wantsPlay.current) play();
    }}
  />;
});

export default YouTubeAudio;
