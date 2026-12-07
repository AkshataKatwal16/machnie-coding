import { useCallback, useEffect, useState } from 'react';

const IMAGES = Array.from({ length: 9 }, (_, i) => ({
  id: i + 1,
  thumb: `https://picsum.photos/id/${i + 10}/300/200`,
  full: `https://picsum.photos/id/${i + 10}/1200/800`,
  caption: `Photo #${i + 1}`,
}));

function Lightbox({ index, onClose, onPrev, onNext }) {
  const [loaded, setLoaded] = useState(false);
  const image = IMAGES[index];

  useEffect(() => setLoaded(false), [index]); // show the placeholder for each new image

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey); // cleanup on close
  }, [onClose, onNext, onPrev]);

  return (
    <div className="backdrop" onClick={onClose}>
      {/* stopPropagation so clicks inside don't close the modal */}
      <figure className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">✕</button>
        {!loaded && <div className="placeholder">Loading…</div>}
        <img src={image.full} alt={image.caption} onLoad={() => setLoaded(true)} style={{ display: loaded ? 'block' : 'none' }} />
        <figcaption>
          <button onClick={onPrev} aria-label="Previous">‹</button>
          <span>{image.caption} · {index + 1} / {IMAGES.length}</span>
          <button onClick={onNext} aria-label="Next">›</button>
        </figcaption>
      </figure>
    </div>
  );
}

export default function App() {
  const [openIndex, setOpenIndex] = useState(null); // null = closed

  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => setOpenIndex((i) => (i + 1) % IMAGES.length), []);
  const prev = useCallback(() => setOpenIndex((i) => (i - 1 + IMAGES.length) % IMAGES.length), []);

  return (
    <div>
      <h2>Gallery</h2>
      <div className="grid">
        {IMAGES.map((img, i) => (
          <button key={img.id} className="thumb" onClick={() => setOpenIndex(i)}>
            <img src={img.thumb} alt={img.caption} loading="lazy" />
          </button>
        ))}
      </div>
      {openIndex !== null && <Lightbox index={openIndex} onClose={close} onNext={next} onPrev={prev} />}
    </div>
  );
}
