import { useEffect, useState } from 'react';

const copy = {
  et: { label: 'Galerii', title: 'Hetked Räim Ruudusest ja Naissaarelt', close: 'Sulge suur pilt', previous: 'Eelmine pilt', next: 'Järgmine pilt' },
  en: { label: 'Gallery', title: 'Moments from Räim Ruudus and Naissaar', close: 'Close large image', previous: 'Previous image', next: 'Next image' },
};

export default function GalleryGrid({
  images = [],
  lang = 'et',
  title = '',
  compact = false,
  limit = 8,
  layout = 'grid',
  showDescriptions = true,
  sectionId = 'map-gallery',
}) {
  const visibleImages = images
    .filter((image) => image?.public_url && image.is_visible !== false)
    .slice(0, Math.max(1, Number(limit) || 8));
  const [activeIndex, setActiveIndex] = useState(null);
  const activeCopy = copy[lang] || copy.et;

  useEffect(() => {
    if (activeIndex === null) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowLeft') setActiveIndex((current) => (current - 1 + visibleImages.length) % visibleImages.length);
      if (event.key === 'ArrowRight') setActiveIndex((current) => (current + 1) % visibleImages.length);
    }
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeIndex, visibleImages.length]);

  if (!visibleImages.length) return null;
  const activeImage = activeIndex === null ? null : visibleImages[activeIndex];

  return (
    <section className={`map-gallery is-${layout}${compact ? ' is-compact' : ''}`} id={compact ? undefined : sectionId}>
      {!compact ? (
        <div className="map-heading">
          <span>{activeCopy.label}</span>
          <h2>{title || activeCopy.title}</h2>
        </div>
      ) : null}
      <div className={`gallery-grid is-${layout}`}>
        {visibleImages.map((image, index) => (
          <button type="button" className={image.is_featured ? 'is-featured' : ''} key={image.id || image.public_url} onClick={() => setActiveIndex(index)}>
            <img src={image.public_url} alt={image.alt_text || image.title || ''} loading="lazy" decoding="async" />
            {(image.title || (showDescriptions && image.description)) ? <span><strong>{image.title}</strong>{showDescriptions && image.description ? <small>{image.description}</small> : null}</span> : null}
          </button>
        ))}
      </div>

      {activeImage ? (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={activeImage.title || activeCopy.label} onClick={() => setActiveIndex(null)}>
          <button className="gallery-lightbox-close" type="button" aria-label={activeCopy.close} onClick={() => setActiveIndex(null)}>×</button>
          {visibleImages.length > 1 ? <button className="gallery-lightbox-previous" type="button" aria-label={activeCopy.previous} onClick={(event) => { event.stopPropagation(); setActiveIndex((activeIndex - 1 + visibleImages.length) % visibleImages.length); }}>‹</button> : null}
          <figure onClick={(event) => event.stopPropagation()}>
            <img src={activeImage.public_url} alt={activeImage.alt_text || activeImage.title || ''} />
            {(activeImage.title || activeImage.description) ? <figcaption><strong>{activeImage.title}</strong>{activeImage.description ? <span>{activeImage.description}</span> : null}</figcaption> : null}
          </figure>
          {visibleImages.length > 1 ? <button className="gallery-lightbox-next" type="button" aria-label={activeCopy.next} onClick={(event) => { event.stopPropagation(); setActiveIndex((activeIndex + 1) % visibleImages.length); }}>›</button> : null}
        </div>
      ) : null}
    </section>
  );
}
