import type { Invitation } from '../types';
import type { CSSProperties } from 'react';
import { Heart, Flower2, Sparkles } from 'lucide-react';
import Countdown from './Countdown';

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

export default function InvitationPreview({ invitation: i, compact = false, onRSVP }: Props) {
  const template = ['royal', 'blush', 'minimal', 'marigold'].includes(i.template) ? i.template : 'royal';
  return <article className={`invite-preview design-${template} ${compact ? 'compact' : ''}`} style={{ '--paper': i.theme, '--accent': i.accent } as CSSProperties}>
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
      <div className="event-list">{i.events.map(e => <div className="event-row" key={e.id}>
        <div><strong>{e.title}</strong><span>{dateLabel(e.date, { day: 'numeric', month: 'short' }, 'Date to be announced')} · {e.time}</span></div>
        <div className="event-place">{e.venue}</div>
      </div>)}</div>
      <div className="story-copy">{i.story}</div><div className="hashtag">{i.hashtag}</div>
      <Heart className="invite-heart" size={19} fill="currentColor"/><p className="footer-note">WITH LOVE & BLESSINGS · SHAADISTORIES</p>
      {onRSVP && <button className="invite-rsvp" onClick={onRSVP}>Kindly reply · RSVP</button>}
    </div>
    <div className="invite-bottom-ornament" aria-hidden="true"><span>✦</span><i/><span>{template === 'marigold' ? '✿' : '❀'}</span><i/><span>✦</span></div>
  </article>;
}
