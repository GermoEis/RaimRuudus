import { FieldLabel } from '@puckeditor/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { acceptedImageTypes } from '../../services/mediaService.js';
import { fetchGalleryImages, uploadGalleryImages } from '../../services/galleryService.js';

export function MediaPicker({ accessToken, field, onChange, value }) {
  const [images, setImages] = useState([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchGalleryImages(accessToken)
      .then((rows) => { if (active) setImages(rows); })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [accessToken]);

  const filteredImages = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return images;
    return images.filter((image) => `${image.title || ''} ${image.alt_text || ''}`.toLowerCase().includes(normalized));
  }, [images, query]);

  function selectImage(image) {
    onChange({
      imageId: image.id,
      storagePath: image.storage_path,
      publicUrl: image.public_url,
      altText: image.alt_text || image.title || '',
    });
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!accessToken) {
      setError('Pildi üleslaadimiseks logi sisse päris adminikontoga.');
      return;
    }
    setIsUploading(true);
    setError('');
    try {
      const [created] = await uploadGalleryImages([file], accessToken, images.length);
      if (created) {
        setImages((current) => [...current, created]);
        selectImage(created);
      }
      if (inputRef.current) inputRef.current.value = '';
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <FieldLabel label={field.label || 'Pilt'}>
      <div className="puck-media-picker">
        {value?.publicUrl ? (
          <div className="puck-media-selected">
            <img src={value.publicUrl} alt={value.altText || ''} />
            <label><span>Alt-tekst</span><input value={value.altText || ''} onChange={(event) => onChange({ ...value, altText: event.target.value })} /></label>
            <button type="button" onClick={() => onChange(null)}>Eemalda valik</button>
          </div>
        ) : null}
        <input className="puck-media-search" type="search" value={query} placeholder="Otsi pilte" onChange={(event) => setQuery(event.target.value)} />
        <label className={`puck-media-upload${isUploading ? ' is-disabled' : ''}`}>
          {isUploading ? 'Laen üles...' : 'Laadi uus pilt'}
          <input ref={inputRef} type="file" accept={acceptedImageTypes.join(',')} onChange={handleUpload} disabled={isUploading} />
        </label>
        {error ? <p className="error-message">{error}</p> : null}
        {isLoading ? <p>Laen pilte...</p> : null}
        <div className="puck-media-grid">
          {filteredImages.map((image) => (
            <button className={value?.imageId === image.id ? 'is-selected' : ''} type="button" key={image.id} onClick={() => selectImage(image)} title={image.title || image.alt_text || 'Pilt'}>
              <img src={image.public_url} alt={image.alt_text || image.title || ''} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </FieldLabel>
  );
}

export function createMediaField(accessToken, label = 'Pilt') {
  return {
    type: 'custom',
    label,
    render: (props) => <MediaPicker {...props} accessToken={accessToken} />,
  };
}
