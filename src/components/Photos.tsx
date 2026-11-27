import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { Photo } from '../types';

interface PolaroidProps {
  photo: Photo;
  /** Si se pasa, la polaroid es un botón que abre la foto en grande. */
  onOpen?: () => void;
  style?: CSSProperties;
}

export function Polaroid({ photo, onOpen, style }: PolaroidProps) {
  const content = (
    <>
      <span className="polaroid-frame">
        <img
          src={photo.src}
          alt={onOpen ? '' : photo.alt}
          loading="lazy"
          decoding="async"
          style={photo.focus ? { objectPosition: photo.focus } : undefined}
        />
      </span>
      <span className="polaroid-caption">{photo.caption ?? ''}</span>
    </>
  );
  return onOpen ? (
    <button type="button" className="polaroid" style={style} onClick={onOpen} aria-label={`Ampliar foto: ${photo.alt}`}>
      {content}
    </button>
  ) : (
    <figure className="polaroid" style={style}>
      {content}
    </figure>
  );
}

interface LightboxProps {
  photos: Photo[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ photos, index, onChange, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = photos[index];
  const go = (delta: number) => onChange((index + delta + photos.length) % photos.length);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!photo) return null;

  // Portal: un ancestro animado con `transform` rompería el `position: fixed`.
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={onClose}>
      <figure className="lightbox-card" key={index} onClick={(e) => e.stopPropagation()}>
        <img src={photo.src} alt={photo.alt} />
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
      <div className="lightbox-controls" onClick={(e) => e.stopPropagation()}>
        {photos.length > 1 && (
          <button type="button" className="btn btn-round" onClick={() => go(-1)} aria-label="Foto anterior">
            ‹
          </button>
        )}
        <button type="button" className="btn btn-round" ref={closeRef} onClick={onClose} aria-label="Cerrar">
          ×
        </button>
        {photos.length > 1 && (
          <button type="button" className="btn btn-round" onClick={() => go(1)} aria-label="Foto siguiente">
            ›
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** Cordel de polaroids de la portada. */
export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length === 0) return null;
  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="gallery-title">
        {title}
      </h2>
      <ul className="clothesline">
        {photos.map((photo, i) => (
          <li key={photo.src} style={{ '--tilt': `${i % 2 ? 2.5 : -2.5}deg` } as CSSProperties}>
            <span className="pin" aria-hidden="true" />
            <Polaroid photo={photo} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
