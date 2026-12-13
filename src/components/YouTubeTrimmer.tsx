import { useRef, useState } from 'react';
import { Minus, Pause, Play, Plus } from 'lucide-react';
import YouTubeAudio, { type YouTubeAudioHandle } from './YouTubeAudio';
import { formatClock } from '../lib/youtube';

type Props = { videoId: string; start: number; end: number; onChange: (start: number, end: number) => void };

const MIN_CLIP = 5;

export default function YouTubeTrimmer({ videoId, start, end, onChange }: Props) {
  const audioRef = useRef<YouTubeAudioHandle>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  const total = Math.floor(duration);
  const gap = Math.min(MIN_CLIP, total);
  const from = Math.min(start, Math.max(0, total - gap));
  const to = end > from && end < total ? end : total;
  const percent = (seconds: number) => (total ? Math.min(100, (seconds / total) * 100) : 0) + '%';

  // An end at the very end of the song is stored as 0 (full song).
  const update = (nextFrom: number, nextTo: number) => onChange(nextFrom, nextTo >= total ? 0 : nextTo);
  const setFrom = (value: number) => {
    const next = Math.max(0, Math.min(value, to - gap));
    update(next, to);
    audioRef.current?.seek(next);
  };
  const setTo = (value: number) => update(from, Math.min(total, Math.max(value, from + gap)));

  const handle = (label: string, value: number, set: (value: number) => void) => <div className="trim-time">
    <span>{label}</span>
    <div>
      <button type="button" aria-label={label + ' one second earlier'} onClick={() => set(value - 1)}><Minus size={14}/></button>
      <b>{formatClock(value)}</b>
      <button type="button" aria-label={label + ' one second later'} onClick={() => set(value + 1)}><Plus size={14}/></button>
    </div>
  </div>;

  return <div className="trimmer">
    <div className="trim-head">
      <img src={'https://i.ytimg.com/vi/' + videoId + '/mqdefault.jpg'} alt="Song thumbnail"/>
      <button type="button" className="trim-play" disabled={!total || failed} onClick={() => playing ? audioRef.current?.pause() : audioRef.current?.play()}>
        {playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Pause' : 'Preview clip'}
      </button>
    </div>
    {failed ? <p className="trim-note error" role="alert">This video cannot be played outside YouTube. Try another link.</p>
      : !total ? <p className="trim-note" role="status">Loading song…</p>
      : <>
        <div className="trim-track">
          <div className="trim-rail"/>
          <div className="trim-selected" style={{ left: percent(from), right: 'calc(100% - ' + percent(to) + ')' }}/>
          <div className="trim-playhead" style={{ left: percent(current) }}/>
          <input type="range" min={0} max={total} value={from} aria-label="Clip start" aria-valuetext={formatClock(from)} onChange={e => setFrom(Number(e.target.value))}/>
          <input type="range" min={0} max={total} value={to} aria-label="Clip end" aria-valuetext={formatClock(to)} onChange={e => setTo(Number(e.target.value))}/>
        </div>
        <div className="trim-times">{handle('Start', from, setFrom)}{handle('End', to, setTo)}</div>
        <p className="trim-note">Clip length {formatClock(to - from)} of {formatClock(total)}. It repeats while guests read.</p>
      </>}
    <YouTubeAudio key={videoId} ref={audioRef} videoId={videoId} start={from} end={to < total ? to : 0} onPlayingChange={setPlaying} onTime={setCurrent} onDuration={setDuration} onError={() => setFailed(true)}/>
  </div>;
}
