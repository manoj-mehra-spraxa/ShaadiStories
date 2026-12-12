import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Copy, Check, MapPin, MessageCircle, Mail, Share2 } from 'lucide-react';
import type { Invitation } from '../types';
import Countdown from './Countdown';
import UnionScene from './UnionScene';
import { GatewayFrame, PhotoBand, rajwadaPhotos } from './RajwadaArt';

type Props = { invitation: Invitation; compact: boolean; opened: boolean; actions: ReactNode };
const photos = [
  'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=900&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=80',
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=900&q=80',
];
const dateLabel = (value: string, options: Intl.DateTimeFormatOptions, fallback: string) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', options) : fallback;

export default function RajwadaInvitation({ invitation: i, compact, opened, actions }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const slides = i.cover_image ? [i.cover_image, ...photos] : photos;
  const place = [i.venue, i.address].filter(Boolean).join(', ');
  const link = typeof window !== 'undefined' ? window.location.href : '';
  const message = `${i.couple_one} & ${i.couple_two} invite you to their wedding: ${link}`;

  useLayoutEffect(() => {
    const node = root.current;
    if (!node || compact || !opened) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.raj-photo', { scale: 1.25, duration: 2.2, ease: 'power3.out' });
      gsap.from('.raj-frame', { scale: 1.12, opacity: 0, transformOrigin: '50% 30%', duration: 1.5, ease: 'power3.out' });
      gsap.to('.raj-photo', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.raj-hero', start: 'top top', end: 'bottom top', scrub: .6 } });
      gsap.utils.toArray<HTMLElement>('.raj-reveal').forEach(section => {
        gsap.from(section.children, { y: 36, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: section, start: 'top 85%' } });
      });
      gsap.utils.toArray<HTMLElement>('.raj-band').forEach(band => {
        gsap.fromTo(band.querySelector('img'), { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: .6 } });
      });
    }, node);
    return () => media.revert();
  }, [i.id, compact, opened]);

  const show = (index: number) => {
    const el = track.current;
    const card = el?.children[(index + slides.length) % slides.length] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const cards = [...el.children] as HTMLElement[];
    const distance = (card: HTMLElement) => Math.abs(card.offsetLeft + card.clientWidth / 2 - middle);
    setSlide(cards.indexOf(cards.reduce((best, card) => distance(card) < distance(best) ? card : best)));
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  };

  const names = <><span>{i.couple_one || 'Your Name'}</span><i>and</i><span>{i.couple_two || 'Your Name'}</span></>;

  return <div className="raj" ref={root}>
    <header className="raj-hero">
      <img className="raj-photo" decoding="async" src={i.cover_image || rajwadaPhotos.palace} alt="Wedding venue"/>
      <GatewayFrame/>
      {!compact && opened && <UnionScene/>}
    </header>

    <section className="raj-arch raj-reveal">
      <p className="raj-shri">॥ श्री गणेशाय नमः ॥</p>
      <p className="raj-shloka">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।<br/>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥</p>
      <p className="raj-kicker">With the blessings of</p>
      <p className="raj-family">{i.family_line || 'Together with our families'}</p>
      <h1>{names}</h1>
      <p className="raj-text">{i.intro}</p>
    </section>

    <PhotoBand arch src={rajwadaPhotos.arches}/>
    <section className="raj-block raj-reveal">
      <p className="raj-script">save the date</p>
      <h2>{dateLabel(i.wedding_date, { day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</h2>
      <p className="raj-kicker">{dateLabel(i.wedding_date, { weekday: 'long' }, '')}</p>
      {i.wedding_date && <Countdown date={i.wedding_date}/>}
    </section>

    {i.events.length > 0 && <section className="raj-block raj-reveal">
      <p className="raj-script">join us for</p>
      <h2>The Celebrations</h2>
      {i.events.map(event => <article className="raj-event" key={event.id}>
        <h3>{event.title}</h3>
        <p>{dateLabel(event.date, { weekday: 'short', day: 'numeric', month: 'long' }, 'Date to be announced')} · {event.time}</p>
        {event.venue && <small>{event.venue}</small>}
      </article>)}
    </section>}

    {place && <section className="raj-block raj-reveal">
      <p className="raj-script">where we gather</p>
      <h2>{i.venue || 'The Venue'}</h2>
      <p className="raj-text">{i.address}</p>
      <a className="raj-pill" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}><MapPin size={15}/> View on map</a>
    </section>}

    {i.story && <section className="raj-block raj-reveal"><p className="raj-script">how it began</p><h2>Our Story</h2><p className="raj-text">{i.story}</p></section>}

    <section className="raj-gallery">
      <p className="raj-script">moments we keep</p>
      <h2>Our Gallery</h2>
      <div className="raj-track" ref={track} onScroll={onScroll}>
        {slides.map((src, index) => <figure className={index === slide ? 'active' : ''} key={src}><img loading="lazy" decoding="async" src={src} alt={`Gallery photo ${index + 1}`}/></figure>)}
      </div>
      <div className="raj-controls">
        <button type="button" onClick={() => show(slide - 1)} aria-label="Previous photo"><ChevronLeft size={18}/></button>
        <span>{slide + 1} / {slides.length}</span>
        <button type="button" onClick={() => show(slide + 1)} aria-label="Next photo"><ChevronRight size={18}/></button>
      </div>
    </section>

    <section className="raj-block raj-reveal">
      <h2>Thank you</h2>
      <p className="raj-text">We can't wait to celebrate this day with you.</p>
      <h2 className="raj-signature">{names}</h2>
      {i.hashtag && <p className="raj-kicker">{i.hashtag}</p>}
      <div className="raj-actions">{actions}</div>
      {!compact && <>
        <p className="raj-kicker">Share this invitation</p>
        <div className="raj-share">
          <button type="button" className="raj-pill" onClick={() => void copy()}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copied' : 'Copy link'}</button>
          <a className="raj-pill" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(message)}`}><MessageCircle size={15}/> WhatsApp</a>
          <a className="raj-pill" href={`mailto:?subject=${encodeURIComponent('Our wedding invitation')}&body=${encodeURIComponent(message)}`}><Mail size={15}/> Email</a>
          {'share' in navigator && <button type="button" className="raj-pill" onClick={() => void navigator.share({ url: link, text: message }).catch(() => {})}><Share2 size={15}/> Share</button>}
        </div>
      </>}
    </section>
    <PhotoBand src={rajwadaPhotos.lotus}/>
  </div>;
}
