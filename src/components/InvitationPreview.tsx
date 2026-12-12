import type { Invitation } from '../types';
import type { CSSProperties } from 'react';
import { useRef, useState } from 'react';
import { Heart, Flower2, Sparkles, CalendarPlus, MapPin, Music2, Pause, Play, Copy, Check } from 'lucide-react';
import Countdown from './Countdown';
import ThreeDecor from './ThreeDecor';

type Props = { invitation: Invitation; compact?: boolean; onRSVP?: () => void };
const dateLabel = (value: string, options: Intl.DateTimeFormatOptions, fallback: string) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', options) : fallback;

function TopArtwork({ template }: { template: string }) {
  if (template === 'blush') return <div className="invite-top-art blush-art" aria-hidden="true">
    <span className="botanical botanical-left">❧</span><span className="botanical botanical-right">❧</span>
    <span className="art-bloom bloom-one">✿</span><span className="art-bloom bloom-two">❀</span><span className="art-bloom bloom-three">✿</span>
  </div>;
  if (template === 'minimal') return <div className="invite-top-art minimal-art" aria-hidden="true">
    <span className="minimal-sun">✳</span><span className="minimal-rule"/><span className="minimal-corner corner-left"/><span className="minimal-corner corner-right"/>
  </div>;
  if (template === 'marigold') return <div className="invite-top-art marigold-art" aria-hidden="true">
    <span className="toran-line"/><span className="toran-flower">✿　✿　✿　✿　✿</span>
    <span className="marigold-hang hang-left">❋<i/>❋</span><span className="marigold-hang hang-right">❋<i/>❋</span><span className="marigold-sun">✺</span>
  </div>;
  return <div className="invite-top-art royal-art" aria-hidden="true">
    <div className="arch arch-one"/><div className="arch arch-two"/><div className="royal-inner-arch"/>
    <span className="top-flower">✿</span><span className="top-leaf">❧</span><span className="royal-side left">✧</span><span className="royal-side right">✧</span>
  </div>;
}

function downloadCalendar(i: Invitation) {
  if (!i.wedding_date) return;
  const date = i.wedding_date.replace(/-/g, '');
  const title = `${i.couple_one} & ${i.couple_two} — Wedding Celebration`;
  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ShaadiStories//Wedding//EN','BEGIN:VEVENT',`UID:${i.id}@shaadistories`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}`,`DTSTART;VALUE=DATE:${date}`,`SUMMARY:${escape(title)}`,`LOCATION:${escape([i.venue,i.address].filter(Boolean).join(', '))}`,`DESCRIPTION:${escape(i.intro || 'Join us to celebrate!')}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = 'our-wedding.ics'; anchor.click();
  URL.revokeObjectURL(url);
}

export default function InvitationPreview({ invitation: i, compact = false, onRSVP }: Props) {
  const template = ['royal', 'blush', 'minimal', 'marigold'].includes(i.template) ? i.template : 'royal';
  const audioRef = useRef<HTMLAudioElement>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const hasLocation = Boolean(i.venue || i.address);
  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio || !i.music_url) return;
    if (musicPlaying) { audio.pause(); setMusicPlaying(false); return; }
    try { await audio.play(); setMusicPlaying(true); } catch { setMusicPlaying(false); }
  }
  async function copyHashtag() {
    if (!i.hashtag) return;
    try { await navigator.clipboard.writeText(i.hashtag); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([i.venue,i.address].filter(Boolean).join(', '))}`;
  return <article className={`invite-preview design-${template} ${compact ? 'compact' : ''}`} style={{ '--paper': i.theme, '--accent': i.accent } as CSSProperties}>
    <ThreeDecor theme={template} compact={compact}/>
    <div className="floating-petals" aria-hidden="true"><i>✿</i><i>✧</i><i>❀</i><i>✦</i><i>✿</i></div>
    <TopArtwork template={template}/>
    <div className="invite-inner">
      {template !== 'minimal' && <div className="ganesh">{template === 'marigold' ? 'शुभ विवाह' : 'ॐ श्री गणेशाय नमः'}</div>}
      <div className="invite-emblem">{template === 'minimal' ? <Sparkles size={22} strokeWidth={1}/> : <Flower2 size={25} strokeWidth={1.15}/>}</div>
      <p className="eyebrow">{template === 'minimal' ? 'A CELEBRATION OF LOVE' : 'THE WEDDING CELEBRATION OF'}</p>
      <h1>{i.couple_one || 'Your Name'} <em>&</em><br/>{i.couple_two || 'Your Name'}</h1>
      <p className="family">{i.family_line}</p><p className="intro">{i.intro}</p>
      <div className="ornament" aria-hidden="true">{template === 'minimal' ? '—  ✳  —' : template === 'blush' ? '❀  ·  ❧  ·  ❀' : template === 'marigold' ? '✺  ✿  ✺  ✿  ✺' : '✧ ───── ❀ ───── ✧'}</div>
      <p className="date-line">{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</p>
      {i.wedding_date && <Countdown date={i.wedding_date}/>}
      <p className="venue-line">{i.venue}</p><p className="address-line">{i.address}</p>
      {hasLocation && <a className="invite-map-link" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={14}/> View venue on map</a>}
      <div className="event-list">{i.events.map(e => <div className="event-row" key={e.id}>
        <div><strong>{e.title}</strong><span>{dateLabel(e.date, { day: 'numeric', month: 'short' }, 'Date to be announced')} · {e.time}</span></div>
        <div className="event-place">{e.venue}</div>
      </div>)}</div>
      <div className="story-copy">{i.story}</div>
      {i.hashtag && <button className="invite-hashtag" onClick={copyHashtag} title="Copy wedding hashtag"><span>{i.hashtag}</span>{copied ? <Check size={14}/> : <Copy size={14}/>}</button>}
      <Heart className="invite-heart" size={19} fill="currentColor"/>
      <p className="footer-note">WITH LOVE & BLESSINGS · SHAADISTORIES</p>
      <div className="invite-interactions">
        {i.wedding_date && <button className="invite-action" onClick={() => downloadCalendar(i)}><CalendarPlus size={15}/> Save the date</button>}
        {i.music_url && <button className="invite-action" onClick={() => void toggleMusic()}>{musicPlaying ? <Pause size={15}/> : <Music2 size={15}/>} {musicPlaying ? 'Pause music' : 'Play our song'}</button>}
      </div>
      {i.music_url && <audio ref={audioRef} src={i.music_url} loop onEnded={() => setMusicPlaying(false)} onPause={() => setMusicPlaying(false)} onPlay={() => setMusicPlaying(true)}/>}
      {onRSVP && <button className="invite-rsvp" onClick={onRSVP}>Kindly reply · RSVP</button>}
    </div>
    <div className="invite-bottom-ornament" aria-hidden="true"><span>✦</span><i/><span>{template === 'marigold' ? '✿' : '❀'}</span><i/><span>✦</span></div>
  </article>;
}
