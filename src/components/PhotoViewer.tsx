import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type Props = { photos: string[]; index: number; onChange: (index: number) => void; onClose: () => void };

// Full screen photo viewer with swipe, arrow keys and Escape.
export default function PhotoViewer({ photos, index, onChange, onClose }: Props) {
  const startX = useRef<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const go = (step: number) => onChange((index + step + photos.length) % photos.length);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return createPortal(<div className="photo-viewer" role="dialog" aria-modal="true" aria-label="Photo viewer"
    onClick={event => event.target === event.currentTarget && onClose()}
    onPointerDown={event => { startX.current = event.clientX; }}
    onPointerUp={event => {
      const moved = startX.current === null ? 0 : event.clientX - startX.current;
      if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
    }}>
    <img src={photos[index]} alt={`Photo ${index + 1} of ${photos.length}`} draggable={false}/>
    <button ref={closeButton} type="button" className="viewer-close" onClick={onClose} aria-label="Close photo"><X size={22}/></button>
    <div className="viewer-controls">
      <button type="button" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={22}/></button>
      <span>{index + 1} / {photos.length}</span>
      <button type="button" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={22}/></button>
    </div>
  </div>, document.body);
}
