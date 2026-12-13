import type { Invitation } from '../types';
import type { CSSProperties } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Heart, Flower2, Sparkles, CalendarPlus, MapPin, Pause, Play, Copy, Check } from 'lucide-react';
import Countdown from './Countdown';
import ThreeDecor from './ThreeDecor';
import UnionScene from './UnionScene';
import RajwadaInvitation from './RajwadaInvitation';
import YouTubeAudio, { type YouTubeAudioHandle } from './YouTubeAudio';
import { parseYouTubeVideoId } from '../lib/youtube';

type Props = { invitation: Invitation; compact?: boolean; onRSVP?: () => void };

const coverPhotos: Record<string, string> = {
  rajwada: 'https://images.unsplash.com/photo-1649878920043-785e8410536d?auto=format&fit=crop&w=1200&q=85',
  royal: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85',
  blush: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  minimal: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
  marigold: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
  palace: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1200&q=85',
  sacred: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?auto=format&fit=crop&w=1200&q=85',
  garden: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  elephant: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85',
  'sacred-union': 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
};

const dateLabel = (value: string, options: Intl.DateTimeFormatOptions, fallback: string) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', options) : fallback;

function TopArtwork({ template }: { template: string }) {
  if (template === 'sacred-union') return <div className="invite-top-art sacred-union-art" aria-hidden="true"><span className="union-sun">✺</span><span className="union-florals">❀　✿　❀</span><span className="union-rule"/></div>;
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
  const template = ['royal', 'blush', 'minimal', 'marigold', 'palace', 'sacred', 'garden', 'elephant', 'sacred-union', 'rajwada'].includes(i.template) ? i.template : 'royal';
  const previewRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const hasLocation = Boolean(i.venue || i.address);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioNeedsTap, setAudioNeedsTap] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const youtubeRef = useRef<YouTubeAudioHandle>(null);
  const youtubeId = i.music_source === 'youtube' ? parseYouTubeVideoId(i.music_url) : null;
  const usesLibraryTrack = !youtubeId && Boolean(i.music_track_url);
  useLayoutEffect(() => {
    if (compact || !opened || template === 'rajwada') return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const root = previewRef.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups: (() => void)[] = [];
      // Stops the CSS entrance animations from overriding the GSAP tweens.
      root.classList.add('gsap-motion');
      cleanups.push(() => root.classList.remove('gsap-motion'));
      const unionCard = root.querySelector<HTMLElement>('.union-card');
      const cover = root.querySelector('.invite-cover');
      const coverArtwork = root.querySelectorAll('.cover-art-kicker, .cover-art-medallion, .cover-art-names, .cover-art-date');
      const artwork = root.querySelector('.invite-top-art');
      const emblem = root.querySelector('.invite-emblem');
      const title = root.querySelector('.invite-inner h1');
      const splitNames = title ? new SplitText(title, { type: 'words,chars', charsClass: 'invite-name-char' }) : null;
      const intro = root.querySelectorAll('.invite-inner > .eyebrow, .invite-inner > .family, .invite-inner > .intro');
      const petals = root.querySelectorAll('.floating-petals i');
      const chapters = root.querySelectorAll('.invite-chapter');
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (unionCard) {
        entrance.from(unionCard, { rotateY: -24, rotateX: 8, y: 50, opacity: 0, transformPerspective: 900, duration: 1.3 })
          .from('.union-title b', { letterSpacing: '.55em', opacity: 0, duration: 1.2 }, '-=.9')
          .from('.union-title span', { y: 12, opacity: 0, duration: .6 }, '-=.6')
          .from('.union-picture', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power4.inOut' }, '-=.7')
          .from('.union-picture img', { scale: 1.3, duration: 1.8 }, '<')
          .from('.union-names > *', { y: 26, opacity: 0, stagger: .14, duration: .8 }, '-=.9');
      } else {
        entrance.from(cover, { clipPath: 'inset(0 0 100% 0)', duration: 1.15 })
          .from(coverArtwork, { y: 22, opacity: 0, stagger: .1, duration: .7 }, '-=.65')
          .from(artwork, { y: -35, opacity: 0, duration: .9 }, '-=1.1');
      }
      entrance.from(emblem, { scale: 0, rotation: -90, opacity: 0, duration: .8, ease: 'back.out(1.8)' }, '-=.5')
        .from(splitNames?.chars || title, { y: 55, opacity: 0, filter: 'blur(9px)', stagger: .035, duration: .8 }, '-=.35')
        .from(intro, { y: 18, opacity: 0, stagger: .12, duration: .65 }, '-=.55')
        .from(petals, { y: -30, opacity: 0, scale: .4, stagger: .1, duration: .75 }, '-=.8');
            chapters.forEach((chapter, index) => {
        gsap.fromTo(chapter, { y: 65, opacity: 0, scale: .975, filter: 'blur(7px)' }, {
          y: 0, opacity: 1, scale: 1, filter: 'blur(0px)', duration: .95, ease: 'power3.out',
          scrollTrigger: { trigger: chapter, start: 'top 88%', end: 'top 54%', toggleActions: 'play none none reverse' },
          delay: index * .025
        });
      });
      const gallery = root.querySelectorAll('.gallery-tiles img');
      if (gallery.length) gsap.from(gallery, { y: 85, rotate: (index) => index === 1 ? 0 : index === 0 ? -7 : 7, scale: .86, opacity: 0, stagger: .16, duration: 1, ease: 'back.out(1.35)', scrollTrigger: { trigger: '.memory-gallery', start: 'top 78%' } });
      const dateAndVenue = root.querySelectorAll('.date-line, .invite-countdown, .venue-line, .address-line, .invite-map-link');
      if (dateAndVenue.length) gsap.from(dateAndVenue, {
        y: 24, opacity: 0, stagger: .1, duration: .75, ease: 'power2.out',
        scrollTrigger: { trigger: '.date-line', start: 'top 83%' }
      });
      const ornaments = root.querySelectorAll('.ornament, .invite-bottom-ornament span');
      ornaments.forEach((ornament, index) => {
        gsap.from(ornament, {
          scale: .3, rotation: index % 2 ? 45 : -45, opacity: 0, duration: .8, ease: 'back.out(2)',
          scrollTrigger: { trigger: ornament, start: 'top 92%' }
        });
      });
      const floatingPetals = root.querySelectorAll('.floating-petals i');
      floatingPetals.forEach((petal, index) => {
        gsap.to(petal, { y: index % 2 ? -17 : 14, x: index % 2 ? 8 : -7, rotation: index % 2 ? 18 : -14, duration: 2.8 + index * .35, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: index * .16 });
      });
      const actions = root.querySelectorAll('.invite-action, .invite-hashtag, .invite-map-link, .invite-rsvp');
      actions.forEach((action) => {
        const lift = () => gsap.to(action, { y: -4, scale: 1.025, duration: .25, ease: 'power2.out', overwrite: true });
        const settle = () => gsap.to(action, { y: 0, scale: 1, duration: .35, ease: 'elastic.out(1,.55)', overwrite: true });
        action.addEventListener('pointerenter', lift);
        action.addEventListener('pointerleave', settle);
        action.addEventListener('focus', lift);
        action.addEventListener('blur', settle);
        cleanups.push(() => {
          action.removeEventListener('pointerenter', lift);
          action.removeEventListener('pointerleave', settle);
          action.removeEventListener('focus', lift);
          action.removeEventListener('blur', settle);
        });
      });
      const coverTilt = root.querySelector('.invite-cover') as HTMLElement | null;
      if (coverTilt) {
        const move = (event: Event) => {
          const pointer = event as PointerEvent;
          if (pointer.pointerType === 'touch') return;
          const rect = coverTilt.getBoundingClientRect();
          const x = (pointer.clientX - rect.left) / rect.width - .5;
          const y = (pointer.clientY - rect.top) / rect.height - .5;
          gsap.to(coverTilt, { rotateY: x * 4, rotateX: -y * 3, transformPerspective: 900, transformOrigin: 'center center', duration: .65, ease: 'power2.out', overwrite: true });
        };
        const reset = () => gsap.to(coverTilt, { rotateX: 0, rotateY: 0, duration: .9, ease: 'elastic.out(1,.55)', overwrite: true });
        coverTilt.addEventListener('pointermove', move);
        coverTilt.addEventListener('pointerleave', reset);
        cleanups.push(() => { coverTilt.removeEventListener('pointermove', move); coverTilt.removeEventListener('pointerleave', reset); });
      }
      const titleAccent = root.querySelector('.invite-inner h1 em');
      if (titleAccent) gsap.from(titleAccent, {
        scale: 0, rotation: -35, opacity: 0, duration: .65, ease: 'back.out(2)',
        delay: .85
      });
      const thankYou = root.querySelector('.invite-thankyou h2');
      if (thankYou) gsap.from(thankYou, { y: 45, letterSpacing: '18px', opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: thankYou, start: 'top 85%' } });
      const rsvp = root.querySelector('.invite-rsvp');
      if (rsvp) gsap.from(rsvp, { y: 30, scale: .92, opacity: 0, duration: .8, ease: 'back.out(1.7)', scrollTrigger: { trigger: rsvp, start: 'top 92%' } });
      return () => cleanups.forEach(cleanup => cleanup());
    }, root);
    return () => media.revert();
  }, [i.id, compact, opened, template]);
  async function copyHashtag() {
    if (!i.hashtag) return;
    try { await navigator.clipboard.writeText(i.hashtag); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([i.venue,i.address].filter(Boolean).join(', '))}`;
  function openInvitation() {
    setOpened(true);
    // Browsers only allow sound after a tap, so music starts when the envelope is opened.
    youtubeRef.current?.play();
    if (usesLibraryTrack && audioRef.current) void audioRef.current.play().then(() => { setAudioNeedsTap(false); setAudioPlaying(true); }).catch(() => { setAudioNeedsTap(true); setAudioPlaying(false); });
  }
  const controls = <>
      <div className="invite-interactions">
        {i.wedding_date && <button className="invite-action" onClick={() => downloadCalendar(i)}><CalendarPlus size={15}/> Save the date</button>}
        {youtubeId && opened && <button type="button" className="invite-action" onClick={() => {
          if (audioPlaying) youtubeRef.current?.pause();
          else youtubeRef.current?.play();
        }}>{audioPlaying ? <Pause size={15}/> : <Play size={15}/>} {audioPlaying ? 'Pause music' : 'Play wedding music'}</button>}
        {usesLibraryTrack && opened && <button type="button" className="invite-action" onClick={() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (audioPlaying) { audio.pause(); setAudioPlaying(false); }
          else void audio.play().then(() => { setAudioNeedsTap(false); setAudioPlaying(true); }).catch(() => { setAudioNeedsTap(true); setAudioPlaying(false); });
        }}>{audioPlaying ? <Pause size={15}/> : <Play size={15}/>} {audioPlaying ? 'Pause music' : 'Play wedding music'}</button>}
      </div>
      {usesLibraryTrack && <div className="music-attribution"><span>♪ {i.music_track_title} · {i.music_track_artist}</span>{i.music_track_attribution && <span>{i.music_track_attribution}</span>}<a href={i.music_track_license_url || i.music_track_page_url} target="_blank" rel="noreferrer">{i.music_track_license.toUpperCase()} licence</a><a href={i.music_track_page_url} target="_blank" rel="noreferrer">Track source</a></div>}
      {onRSVP && <button className="invite-rsvp" onClick={onRSVP}>Kindly reply · RSVP</button>}
  </>;
  return <article ref={previewRef} className={`invite-preview design-${template} ${compact ? 'compact' : ''} ${opened ? 'is-opened' : ''}`} style={{ '--paper': i.theme, '--accent': i.accent } as CSSProperties}>
    {!opened && <button className='invite-envelope' type='button' onClick={openInvitation} aria-label='Open wedding invitation'><span className='envelope-kicker'>YOU ARE INVITED</span><span className='envelope-monogram'><Flower2 size={27}/></span><span className='envelope-names'>{i.couple_one || 'Your Name'} <i>&</i> {i.couple_two || 'Your Name'}</span><span className='envelope-family'>{i.family_line || 'Together with their families'}</span><span className='envelope-date'>{dateLabel(i.wedding_date, { day: 'numeric', month: 'long', year: 'numeric' }, 'A day to remember')}</span><span className='envelope-seal'>✿</span><span className='envelope-hint'>TAP TO OPEN <i aria-hidden='true'>↓</i></span></button>}
    <div className='invitation-content'>
    {template === 'rajwada' ? <RajwadaInvitation invitation={i} compact={compact} opened={opened} actions={controls}/> : <>
    {!compact && opened && template !== 'sacred-union' && <ThreeDecor theme={template}/>}
    <div className="floating-petals" aria-hidden="true"><i>✿</i><i>✧</i><i>❀</i><i>✦</i><i>✿</i></div>
    <TopArtwork template={template}/>
    {template === 'sacred-union' ? <div className="invite-cover union-card">
      <div className="union-title"><b>Wedding</b><span>Invitation</span></div>
      <div className="union-picture union-picture-art" role="img" aria-label="Traditional floral wedding ornament made with CSS"><span className="union-art-vine">❧　✿　❧</span><span className="union-art-medallion"><Flower2 size={54} strokeWidth={1}/></span><span className="union-art-caption">TWO FAMILIES · ONE FOREVER</span></div>
      <div className="union-seal" aria-hidden="true">✦</div>
      {!compact && opened && <UnionScene/>}
      <div className="union-names"><strong>{i.couple_one || 'Your Name'} <i>&</i> {i.couple_two || 'Your Name'}</strong><small>{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</small></div>
    </div> : <div className={`invite-cover cover-art cover-art-${template}`}>
        <img className="cover-photo" src={coverPhotos[template]} alt={`Indian wedding setting for ${i.couple_one || "the couple"} and ${i.couple_two || "the couple"}`} loading="lazy" decoding="async"/>
        <span className="cover-art-kicker">THE WEDDING CELEBRATION</span>
        <span className="cover-art-medallion"><Flower2 size={42} strokeWidth={1}/></span>
        <span className="cover-art-names">{i.couple_one || 'Your Name'} <i>&</i> {i.couple_two || 'Your Name'}</span>
        <span className="cover-art-date">{dateLabel(i.wedding_date, { day: 'numeric', month: 'long', year: 'numeric' }, 'A day to remember')}</span>
        <span className="cover-caption">A CELEBRATION OF TWO FAMILIES</span>
        <span className="cover-scroll-cue"><i/> SCROLL TO EXPLORE <b>↓</b></span>
    </div>}
    <div className="invite-inner">
      {template !== 'minimal' && <div className="ganesh">{template === 'marigold' ? 'शुभ विवाह' : 'ॐ श्री गणेशाय नमः'}</div>}
      <div className="invite-emblem">{template === 'minimal' ? <Sparkles size={22} strokeWidth={1}/> : <Flower2 size={25} strokeWidth={1.15}/>}</div>
      <p className="eyebrow">{template === 'minimal' ? 'A CELEBRATION OF LOVE' : 'THE WEDDING CELEBRATION OF'}</p>
      <h1>{i.couple_one || 'Your Name'} <em>&</em><br/>{i.couple_two || 'Your Name'}</h1>
      <p className="intro">{i.intro}</p><div className="family-blessing invite-chapter"><span>WITH THE BLESSINGS OF</span><b>{i.family_line || "Together with our families"}</b><small>request the honour of your presence</small></div>
      <div className="ornament" aria-hidden="true">{template === 'minimal' ? '—  ✳  —' : template === 'blush' ? '❀  ·  ❧  ·  ❀' : template === 'marigold' ? '✺  ✿  ✺  ✿  ✺' : '✧ ───── ❀ ───── ✧'}</div>
      <p className="date-line">{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</p>
      {i.wedding_date && <Countdown date={i.wedding_date}/>}
      <div className="venue-card invite-chapter"><span className="venue-kicker">THE CELEBRATION</span><p className="venue-line">{i.venue}</p><p className="address-line">{i.address}</p>
      {hasLocation && <a className="invite-map-link" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={14}/> View venue on map</a>}</div>
      <motion.section
        className="celebrations-section invite-chapter"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.18 }}
        variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, staggerChildren: 0.14, ease: [0.22, 1, 0.36, 1] } } }}
      >
        <motion.div className="celebrations-heading" variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>
          <span>join us for</span>
          <h2>The Celebrations</h2>
          <i aria-hidden="true">✦　────────　✦</i>
        </motion.div>
        <div className="event-list">
          {i.events.map((e, index) => <motion.article
            className="event-row"
            key={e.id}
            variants={{ hidden: { opacity: 0, y: 30, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] } } }}
            whileHover={{ y: -5, transition: { duration: 0.22 } }}
            whileTap={{ scale: 0.985 }}
          >
            <span className="event-number">{String(index + 1).padStart(2, '0')}</span>
            <div className="event-details">
              <strong>{e.title}</strong>
              <span className="event-date">{dateLabel(e.date, { weekday: 'short', day: 'numeric', month: 'long' }, 'Date to be announced')} <i>·</i> {e.time}</span>
              <span className="event-place"><MapPin size={13}/>{e.venue}</span>
            </div>
            <span className="event-sparkle" aria-hidden="true">✧</span>
          </motion.article>)}
        </div>
      </motion.section>
      <div className="story-copy invite-chapter">{i.story}</div>
      <section className="memory-gallery invite-chapter"><p className="gallery-script">moments we keep</p><h2>Our Gallery</h2><div className="gallery-tiles"><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=500&q=80" alt="Wedding memory"/><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1519741497674-611481863552?w=500&q=80" alt="Wedding flowers"/><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500&q=80" alt="Wedding celebration"/></div><span className="gallery-count">A FEW MOMENTS TO REMEMBER</span></section>
      {i.hashtag && <button className="invite-hashtag" onClick={copyHashtag} title="Copy wedding hashtag"><span>{i.hashtag}</span>{copied ? <Check size={14}/> : <Copy size={14}/>}</button>}
      <Heart className="invite-heart" size={19} fill="currentColor"/>
      <section className="invite-thankyou invite-chapter"><span>with love and gratitude</span><h2>Thank you</h2><p>for being part of our story</p></section>
      <p className="footer-note">WITH LOVE & BLESSINGS · SHAADISTORIES</p>
      {controls}
    </div>
    <div className="invite-bottom-ornament" aria-hidden="true"><span>✦</span><i/><span>{template === 'marigold' ? '✿' : '❀'}</span><i/><span>✦</span></div>
    </>}
    </div>
    {youtubeId && <YouTubeAudio key={youtubeId} ref={youtubeRef} videoId={youtubeId} start={i.music_start_seconds || 0} end={i.music_end_seconds || 0} onPlayingChange={setAudioPlaying}/>}
    {usesLibraryTrack && <audio ref={audioRef} src={i.music_track_url} preload="none" loop aria-label="Wedding background music" onPlay={() => { setAudioPlaying(true); setAudioNeedsTap(false); }} onPause={() => setAudioPlaying(false)} onError={() => { setAudioPlaying(false); setAudioNeedsTap(true); }} />}
  </article>;
}
