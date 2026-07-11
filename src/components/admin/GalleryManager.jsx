import { useEffect, useRef, useState } from 'react';
import {
  deleteGalleryImage,
  fetchGalleryImages,
  saveGalleryOrder,
  uploadGalleryImages,
} from '../../services/galleryService.js';
import { acceptedImageTypes } from '../../services/mediaService.js';
import useUnsavedChangesWarning from '../../hooks/useUnsavedChangesWarning.js';

function moveItem(items, fromIndex, toIndex) {
  if (toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) return items;
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

export default function GalleryManager({ accessToken }) {
  const [images, setImages] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const inputRef = useRef(null);
  useUnsavedChangesWarning(isDirty);

  async function loadImages() {
    setIsLoading(true);
    try {
      setImages(await fetchGalleryImages(accessToken));
    } catch (loadError) {
      setError(`${loadError.message} Käivita esmalt CMS-i SQL-migratsioon.`);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadImages(); }, [accessToken]);

  function updateImage(index, changes) {
    setImages((current) => current.map((image, imageIndex) => {
      if (changes.is_featured && imageIndex !== index) return { ...image, is_featured: false };
      return imageIndex === index ? { ...image, ...changes } : image;
    }));
    setIsDirty(true);
    setMessage('');
  }

  async function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (!accessToken) {
      setError('Piltide üleslaadimiseks logi sisse päris adminikontoga.');
      return;
    }
    setIsUploading(true);
    setError('');
    setMessage('');
    try {
      const created = await uploadGalleryImages(files, accessToken, images.length);
      setImages((current) => [...current, ...created]);
      setMessage(`${created.length} pilti lisatud.`);
      if (inputRef.current) inputRef.current.value = '';
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      const saved = await saveGalleryOrder(images, accessToken);
      setImages(saved.sort((a, b) => a.sort_order - b.sort_order));
      setIsDirty(false);
      setMessage('Galerii salvestatud.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(image) {
    if (!window.confirm(`Kas kustutada pilt "${image.title || 'Nimetu pilt'}"?`)) return;
    setError('');
    try {
      await deleteGalleryImage(image, accessToken);
      setImages((current) => current.filter((item) => item.id !== image.id));
      setMessage('Pilt kustutatud.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section className="admin-card admin-manager-card">
      <div className="admin-manager-heading">
        <div>
          <h2>Galerii</h2>
          <p className="admin-note">JPEG, PNG või WebP, kuni 10 MB pildi kohta. Pildid laetakse Supabase Storage’isse.</p>
        </div>
        <div className="admin-actions">
          <label className={`button button-secondary admin-file-button${isUploading ? ' is-disabled' : ''}`}>
            {isUploading ? 'Laen üles...' : 'Lisa pildid'}
            <input ref={inputRef} type="file" accept={acceptedImageTypes.join(',')} multiple onChange={handleUpload} disabled={isUploading} />
          </label>
          <button className="button button-primary" type="button" onClick={handleSave} disabled={isSaving || isLoading}>
            {isSaving ? 'Salvestan...' : 'Salvesta galerii'}
          </button>
        </div>
      </div>
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
      {isLoading ? <p>Laen galeriid...</p> : null}
      {!isLoading && images.length === 0 ? <p className="admin-empty-state">Galerii on tühi. Lisa esimene pilt.</p> : null}
      <div className="admin-gallery-list">
        {images.map((image, index) => (
          <article
            className={`admin-gallery-item${dragIndex === index ? ' is-dragging' : ''}`}
            draggable
            key={image.id}
            onDragStart={() => setDragIndex(index)}
            onDragEnd={() => setDragIndex(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) {
                setImages((current) => moveItem(current, dragIndex, index));
                setIsDirty(true);
              }
              setDragIndex(null);
            }}
          >
            <img src={image.public_url} alt={image.alt_text || image.title || ''} loading="lazy" />
            <div className="admin-gallery-fields">
              <label className="admin-field"><span>Pealkiri</span><input value={image.title || ''} onChange={(event) => updateImage(index, { title: event.target.value })} /></label>
              <label className="admin-field"><span>Alt-tekst</span><input value={image.alt_text || ''} onChange={(event) => updateImage(index, { alt_text: event.target.value })} /></label>
              <label className="admin-field"><span>Lühikirjeldus</span><textarea rows="3" value={image.description || ''} onChange={(event) => updateImage(index, { description: event.target.value })} /></label>
              <div className="admin-checkbox-row">
                <label className="admin-checkbox"><input type="checkbox" checked={image.is_visible !== false} onChange={(event) => updateImage(index, { is_visible: event.target.checked })} /><span>Avalik</span></label>
                <label className="admin-checkbox"><input type="checkbox" checked={Boolean(image.is_featured)} onChange={(event) => updateImage(index, { is_featured: event.target.checked })} /><span>Kaanepilt</span></label>
              </div>
              <div className="admin-section-actions">
                <button className="button button-secondary" type="button" onClick={() => { setImages((current) => moveItem(current, index, index - 1)); setIsDirty(true); }} disabled={index === 0}>Üles</button>
                <button className="button button-secondary" type="button" onClick={() => { setImages((current) => moveItem(current, index, index + 1)); setIsDirty(true); }} disabled={index === images.length - 1}>Alla</button>
                <button className="button button-danger" type="button" onClick={() => handleDelete(image)}>Kustuta</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
