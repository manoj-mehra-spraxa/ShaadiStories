import type { Invitation } from '../types';
import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Heart, Flower2, Sparkles, CalendarPlus, MapPin, Music2, Pause, Play, Copy, Check } from 'lucide-react';
import Countdown from './Countdown';
import ThreeDecor from './ThreeDecor';
import ThreeCoverScene from './ThreeCoverScene';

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
  if (template === 'palace') return <div className="invite-top-art palace-art" aria-hidden="true"><span className="palace-sun">✺</span><span className="palace-arch">⌂</span><span className="palace-vines">❧　✿　❧</span></div>;
  if (template === 'sacred') return <div className="invite-top-art sacred-art" aria-hidden="true"><span className="sacred-toran">✿　❋　✿　❋　✿</span><span className="sacred-diya">ॐ</span><span className="sacred-border"/></div>;
  if (template === 'garden') return <div className="invite-top-art garden-art" aria-hidden="true"><span className="garden-vine vine-a">❧</span><span className="garden-vine vine-b">❧</span><span className="garden-bloom">✿　❀　✿</span></div>;
  if (template === 'elephant') return <div className="invite-top-art elephant-art" aria-hidden="true"><span className="elephant-medallion">✺</span><span className="elephant-procession">♞　♞</span><span className="elephant-flower">✿</span></div>;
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
  const template = ['royal', 'blush', 'minimal', 'marigold', 'palace', 'sacred', 'garden', 'elephant'].includes(i.template) ? i.template : 'royal';
  const audioRef = useRef<HTMLAudioElement>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const hasLocation = Boolean(i.venue || i.address);
  useEffect(() => {
    const root = document.querySelector('.invite-preview:not(.compact)') || document.querySelector('.invite-preview');
    if (!root) return;
    const chapters = root.querySelectorAll('.invite-chapter');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('chapter-visible'); observer.unobserve(entry.target); } }), { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    chapters.forEach(chapter => observer.observe(chapter));
    return () => observer.disconnect();
  }, [i.id]);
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
    <div className="invite-cover" aria-label="Wedding invitation artwork">
      <img src={i.cover_image || ({ palace: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1200&q=88', sacred: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?w=1200&q=88', garden: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=88', elephant: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=88', marigold: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200&q=88', blush: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=88', minimal: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=88' } as Record<string,string>)[template] || 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=88'} alt="Wedding celebration scene"/>
      <ThreeCoverScene theme={template}/><span className="cover-caption">A CELEBRATION OF TWO FAMILIES</span><span className="cover-scroll-cue"><i/> SCROLL TO EXPLORE <b>↓</b></span>
    </div>
    <div className="invite-inner">
      {template !== 'minimal' && <div className="ganesh">{template === 'marigold' ? 'शुभ विवाह' : 'ॐ श्री गणेशाय नमः'}</div>}
      <div className="invite-emblem">{template === 'minimal' ? <Sparkles size={22} strokeWidth={1}/> : <Flower2 size={25} strokeWidth={1.15}/>}</div>
      <p className="eyebrow">{template === 'minimal' ? 'A CELEBRATION OF LOVE' : 'THE WEDDING CELEBRATION OF'}</p>
      <h1>{i.couple_one || 'Your Name'} <em>&</em><br/>{i.couple_two || 'Your Name'}</h1>
      <p className="family">{i.family_line}</p><p className="intro">{i.intro}</p><div className="family-blessing invite-chapter"><span>WITH THE BLESSINGS OF</span><b>{i.family_line || "Together with our families"}</b><small>request the honour of your presence</small></div>
      <div className="ornament" aria-hidden="true">{template === 'minimal' ? '—  ✳  —' : template === 'blush' ? '❀  ·  ❧  ·  ❀' : template === 'marigold' ? '✺  ✿  ✺  ✿  ✺' : '✧ ───── ❀ ───── ✧'}</div>
      <p className="date-line">{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</p>
      {i.wedding_date && <Countdown date={i.wedding_date}/>}
      <p className="venue-line">{i.venue}</p><p className="address-line">{i.address}</p>
      {hasLocation && <a className="invite-map-link" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={14}/> View venue on map</a>}
      <div className="event-list invite-chapter">{i.events.map(e => <div className="event-row" key={e.id}>
        <div><strong>{e.title}</strong><span>{dateLabel(e.date, { day: 'numeric', month: 'short' }, 'Date to be announced')} · {e.time}</span></div>
        <div className="event-place">{e.venue}</div>
      </div>)}</div>
      <div className="story-copy invite-chapter">{i.story}</div>
      <section className="memory-gallery invite-chapter"><p className="gallery-script">moments we keep</p><h2>Our Gallery</h2><div className="gallery-tiles"><img src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=500&q=80" alt="Wedding memory"/><img src="https://images.unsplash.com/photo-1519741497674-611481863552?w=500&q=80" alt="Wedding flowers"/><img src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500&q=80" alt="Wedding celebration"/></div><span className="gallery-count">A FEW MOMENTS TO REMEMBER</span></section>
      {i.hashtag && <button className="invite-hashtag" onClick={copyHashtag} title="Copy wedding hashtag"><span>{i.hashtag}</span>{copied ? <Check size={14}/> : <Copy size={14}/>}</button>}
      <Heart className="invite-heart" size={19} fill="currentColor"/>
      <section className="invite-thankyou invite-chapter"><span>with love and gratitude</span><h2>Thank you</h2><p>for being part of our story</p></section>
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
