import { useEffect, useMemo, useState } from 'react';
import {
  addPostImages,
  deletePost,
  deletePostImage,
  fetchAdminPosts,
  isPostSlugAvailable,
  savePost,
  slugifyPostTitle,
  updatePostImage,
  uploadPostCover,
} from '../../services/postsService.js';
import { acceptedImageTypes, deleteImages } from '../../services/mediaService.js';
import useUnsavedChangesWarning from '../../hooks/useUnsavedChangesWarning.js';

const emptyPost = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  status: 'draft',
  published_at: '',
  sort_order: 0,
  facebook_post_url: '',
  show_facebook_embed: false,
  cover_image_path: '',
  cover_image_url: '',
  post_images: [],
};

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function paragraphs(value = '') {
  return String(value).split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
}

export default function PostsManager({ accessToken }) {
  const [posts, setPosts] = useState([]);
  const [draft, setDraft] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [coverFile, setCoverFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  useUnsavedChangesWarning(isDirty);

  async function loadPosts(selectId) {
    setIsLoading(true);
    try {
      const rows = await fetchAdminPosts(accessToken);
      setPosts(rows);
      if (selectId) setDraft(rows.find((post) => post.id === selectId) || null);
    } catch (loadError) {
      setError(`${loadError.message} Käivita esmalt CMS-i SQL-migratsioon.`);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadPosts(); }, [accessToken]);

  const coverPreview = useMemo(() => (
    coverFile ? URL.createObjectURL(coverFile) : draft?.cover_image_url
  ), [coverFile, draft?.cover_image_url]);

  useEffect(() => {
    if (!coverFile || !coverPreview) return undefined;
    return () => URL.revokeObjectURL(coverPreview);
  }, [coverFile, coverPreview]);

  function startNewPost() {
    setDraft({ ...emptyPost });
    setSlugTouched(false);
    setCoverFile(null);
    setGalleryFiles([]);
    setMessage('');
    setError('');
    setIsDirty(false);
  }

  function selectPost(post) {
    setDraft({ ...post, published_at: toDateTimeLocal(post.published_at) });
    setSlugTouched(true);
    setCoverFile(null);
    setGalleryFiles([]);
    setMessage('');
    setError('');
    setIsDirty(false);
  }

  function updateDraft(changes) {
    setDraft((current) => ({ ...current, ...changes }));
    setIsDirty(true);
    setMessage('');
  }

  function handleTitleChange(title) {
    updateDraft({ title, ...(!slugTouched ? { slug: slugifyPostTitle(title) } : {}) });
  }

  async function handleSave() {
    if (!draft?.title.trim()) {
      setError('Lisa postitusele pealkiri.');
      return;
    }
    if (!draft.slug.trim()) {
      setError('Lisa postitusele URL-i nimi.');
      return;
    }
    if (draft.facebook_post_url && !/^https?:\/\//i.test(draft.facebook_post_url)) {
      setError('Facebooki link peab algama http:// või https://.');
      return;
    }
    if (!accessToken) {
      setError('Postituse salvestamiseks logi sisse päris adminikontoga.');
      return;
    }

    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      const slug = slugifyPostTitle(draft.slug);
      if (!(await isPostSlugAvailable(slug, draft.id, accessToken))) {
        throw new Error('Selle URL-i nimega postitus on juba olemas.');
      }

      let nextDraft = {
        ...draft,
        slug,
        published_at: draft.published_at ? new Date(draft.published_at).toISOString() : null,
      };

      const previousCoverPath = draft.cover_image_path;
      if (coverFile) {
        const cover = await uploadPostCover(coverFile, accessToken);
        nextDraft = { ...nextDraft, cover_image_path: cover.storage_path, cover_image_url: cover.public_url };
      }

      let saved = await savePost(nextDraft, accessToken);
      if (!saved) throw new Error('Postituse salvestamine ebaõnnestus.');
      if (coverFile && previousCoverPath && previousCoverPath !== saved.cover_image_path) {
        await deleteImages([previousCoverPath], accessToken);
      }

      await Promise.all((draft.post_images || []).map((image, index) => updatePostImage({
        ...image,
        sort_order: index * 10,
      }, accessToken)));

      if (galleryFiles.length) {
        const added = await addPostImages(saved.id, galleryFiles, accessToken, draft.post_images?.length || 0);
        saved = { ...saved, post_images: [...(draft.post_images || []), ...added] };
      }

      setCoverFile(null);
      setGalleryFiles([]);
      setIsDirty(false);
      setMessage('Postitus salvestatud.');
      await loadPosts(saved.id);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePost(post) {
    if (!window.confirm(`Kas kustutada postitus "${post.title}" koos selle piltidega?`)) return;
    setError('');
    try {
      await deletePost(post, accessToken);
      setPosts((current) => current.filter((item) => item.id !== post.id));
      if (draft?.id === post.id) setDraft(null);
      setMessage('Postitus kustutatud.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function handleDeleteImage(image) {
    if (!window.confirm('Kas eemaldada see pilt postitusest?')) return;
    try {
      await deletePostImage(image, accessToken);
      updateDraft({ post_images: draft.post_images.filter((item) => item.id !== image.id) });
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function movePostImage(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= draft.post_images.length) return;
    const images = [...draft.post_images];
    const [image] = images.splice(index, 1);
    images.splice(target, 0, image);
    updateDraft({ post_images: images });
  }

  return (
    <section className="admin-card admin-manager-card">
      <div className="admin-manager-heading">
        <div>
          <h2>Postitused</h2>
          <p className="admin-note">Loo teateid, sündmusi ja uudiseid. Avalehel kuvatakse ainult avaldatud postitused.</p>
        </div>
        <button className="button button-primary" type="button" onClick={startNewPost}>Uus postitus</button>
      </div>
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="admin-posts-layout">
        <aside className="admin-post-list" aria-label="Postituste nimekiri">
          {isLoading ? <p>Laen postitusi...</p> : null}
          {!isLoading && posts.length === 0 ? <p className="admin-empty-state">Postitusi veel pole.</p> : null}
          {posts.map((post) => (
            <article className={`admin-post-list-item${draft?.id === post.id ? ' is-active' : ''}`} key={post.id}>
              <button type="button" onClick={() => selectPost(post)}>
                <strong>{post.title}</strong>
                <span>{post.status === 'published' ? 'Avaldatud' : post.status === 'hidden' ? 'Peidetud' : 'Mustand'}</span>
              </button>
              <button className="admin-text-danger" type="button" onClick={() => handleDeletePost(post)}>Kustuta</button>
            </article>
          ))}
        </aside>

        {draft ? (
          <div className="admin-post-editor">
            <div className="admin-post-editor-fields">
              <label className="admin-field"><span>Pealkiri</span><input value={draft.title} onChange={(event) => handleTitleChange(event.target.value)} /></label>
              <label className="admin-field"><span>URL-i nimi</span><input value={draft.slug} onChange={(event) => { setSlugTouched(true); updateDraft({ slug: slugifyPostTitle(event.target.value) }); }} /></label>
              <label className="admin-field"><span>Lühikokkuvõte</span><textarea rows="3" value={draft.excerpt || ''} onChange={(event) => updateDraft({ excerpt: event.target.value })} /></label>
              <label className="admin-field"><span>Põhitekst</span><textarea rows="10" value={draft.content || ''} onChange={(event) => updateDraft({ content: event.target.value })} /></label>
              <div className="admin-form-row">
                <label className="admin-field"><span>Olek</span><select value={draft.status} onChange={(event) => updateDraft({ status: event.target.value })}><option value="draft">Mustand</option><option value="published">Avaldatud</option><option value="hidden">Peidetud</option></select></label>
                <label className="admin-field"><span>Avaldamise aeg</span><input type="datetime-local" value={draft.published_at || ''} onChange={(event) => updateDraft({ published_at: event.target.value })} /></label>
              </div>

              <div className="admin-media-field">
                <strong>Kaanepilt</strong>
                {coverPreview ? <img src={coverPreview} alt="Postituse kaanepildi eelvaade" /> : null}
                <label className="button button-secondary admin-file-button">Vali kaanepilt<input type="file" accept={acceptedImageTypes.join(',')} onChange={(event) => { setCoverFile(event.target.files?.[0] || null); setIsDirty(true); }} /></label>
              </div>

              <div className="admin-media-field">
                <strong>Postituse lisapildid</strong>
                <label className="button button-secondary admin-file-button">Lisa pilte<input type="file" accept={acceptedImageTypes.join(',')} multiple onChange={(event) => { setGalleryFiles(Array.from(event.target.files || [])); setIsDirty(true); }} /></label>
                {galleryFiles.length ? <span>{galleryFiles.length} uut pilti valitud</span> : null}
                <div className="admin-post-image-list">
                  {(draft.post_images || []).map((image, index) => (
                    <article key={image.id}>
                      <img src={image.public_url} alt={image.alt_text || ''} loading="lazy" />
                      <label className="admin-field"><span>Alt-tekst</span><input value={image.alt_text || ''} onChange={(event) => updateDraft({ post_images: draft.post_images.map((item, itemIndex) => itemIndex === index ? { ...item, alt_text: event.target.value } : item) })} /></label>
                      <div className="admin-section-actions"><button className="button button-secondary" type="button" onClick={() => movePostImage(index, -1)} disabled={index === 0}>Üles</button><button className="button button-secondary" type="button" onClick={() => movePostImage(index, 1)} disabled={index === draft.post_images.length - 1}>Alla</button><button className="button button-danger" type="button" onClick={() => handleDeleteImage(image)}>Eemalda</button></div>
                    </article>
                  ))}
                </div>
              </div>

              <label className="admin-field"><span>Facebooki postituse URL</span><input type="url" value={draft.facebook_post_url || ''} onChange={(event) => updateDraft({ facebook_post_url: event.target.value })} placeholder="https://www.facebook.com/..." /></label>
              <label className="admin-checkbox"><input type="checkbox" checked={Boolean(draft.show_facebook_embed)} onChange={(event) => updateDraft({ show_facebook_embed: event.target.checked })} /><span>Näita Facebooki postitust veebilehel</span></label>

              <div className="admin-section-actions">
                <button className="button button-secondary" type="button" onClick={() => setDraft(null)}>Tühista</button>
                <button className="button button-primary" type="button" onClick={handleSave} disabled={isSaving}>{isSaving ? 'Salvestan...' : 'Salvesta postitus'}</button>
              </div>
            </div>

            <article className="admin-post-preview">
              <span>Eelvaade</span>
              {coverPreview ? <img src={coverPreview} alt="" /> : null}
              <h3>{draft.title || 'Postituse pealkiri'}</h3>
              {draft.excerpt ? <p className="admin-post-preview-excerpt">{draft.excerpt}</p> : null}
              {paragraphs(draft.content).map((paragraph, index) => <p key={`${paragraph}-${index}`}>{paragraph}</p>)}
              {draft.facebook_post_url ? <a href={draft.facebook_post_url} target="_blank" rel="noreferrer">Vaata Facebookis</a> : null}
            </article>
          </div>
        ) : (
          <div className="admin-empty-state">Vali vasakult postitus või loo uus.</div>
        )}
      </div>
    </section>
  );
}
