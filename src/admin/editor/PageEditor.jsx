import { Puck, Render } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import PageSidebar from '../../components/puck/PageSidebar.jsx';
import useUnsavedChangesWarning from '../../hooks/useUnsavedChangesWarning.js';
import { cloneHomePageData, defaultHomePageData } from '../../puck/defaultHomePageData.js';
import { buildPageRuntime } from '../../puck/pageRuntime.js';
import { fetchGalleryImages } from '../../services/galleryService.js';
import {
  fetchAdminPage,
  publishPage,
  restorePublishedDraft,
  savePageDraft,
  validatePuckData,
} from '../../services/pagesService.js';
import { fetchPublishedPosts } from '../../services/postsService.js';
import ComposedPageEditor from './ComposedPageEditor.jsx';
import { createMediaField } from './MediaPicker.jsx';
import { createPuckConfig, publicPuckConfig } from './puckConfig.jsx';

function withoutPracticalSection(data) {
  const validated = validatePuckData(data);
  if (!validated) return null;
  return {
    ...validated,
    content: validated.content.filter((item) => item.type !== 'PracticalSection'),
  };
}

function EditorPreview({ content, data, galleryImages, lang, onClose, onLanguageChange, posts }) {
  const runtime = buildPageRuntime(data, content, galleryImages, posts, lang);
  return (
    <div className="puck-draft-preview" role="dialog" aria-modal="true" aria-label="Lehe mustandi eelvaade">
      <div className="puck-draft-preview-bar">
        <strong>Mustandi eelvaade</strong>
        <LanguageToggle lang={lang} onLanguageChange={onLanguageChange} />
        <button type="button" onClick={onClose}>Sulge</button>
      </div>
      <div className="map-design">
        <PageSidebar lang={lang} onLanguageChange={onLanguageChange} runtime={runtime} />
        <Render config={publicPuckConfig} data={data} metadata={runtime} />
      </div>
    </div>
  );
}

export default function PageEditor({ accessToken, content, onDirtyChange }) {
  const [editorData, setEditorData] = useState(() => withoutPracticalSection(cloneHomePageData()));
  const [publishedData, setPublishedData] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [posts, setPosts] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [previewLang, setPreviewLang] = useState('et');
  const [editorKey, setEditorKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const latestDataRef = useRef(editorData);
  useUnsavedChangesWarning(isDirty);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const config = useMemo(() => createPuckConfig({
    imageField: createMediaField(accessToken, 'Pilt'),
  }), [accessToken]);
  const runtime = useMemo(() => ({
    ...buildPageRuntime(editorData, content, galleryImages, posts, previewLang),
    onLanguageChange: setPreviewLang,
  }), [content, editorData, galleryImages, posts, previewLang]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.allSettled([
      accessToken ? fetchAdminPage('home', accessToken) : Promise.resolve(null),
      fetchGalleryImages(accessToken),
      fetchPublishedPosts(),
    ]).then(([pageResult, galleryResult, postsResult]) => {
      if (!active) return;
      const page = pageResult.status === 'fulfilled' ? pageResult.value : null;
      const published = validatePuckData(page?.published_data);
      const draft = withoutPracticalSection(page?.draft_data)
        || withoutPracticalSection(published)
        || withoutPracticalSection(cloneHomePageData(defaultHomePageData));
      setEditorData(draft);
      latestDataRef.current = draft;
      setPublishedData(published);
      if (galleryResult.status === 'fulfilled') setGalleryImages(galleryResult.value);
      if (postsResult.status === 'fulfilled') setPosts(postsResult.value);
      if (pageResult.status === 'rejected') setError(`${pageResult.reason?.message || 'Lehe andmeid ei saanud laadida.'} Käivita Supabase CMS-i migratsioon.`);
      if (!accessToken) setError('Mustandi salvestamiseks ja avaldamiseks logi sisse päris adminikontoga.');
    }).finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [accessToken]);

  function handleChange(data) {
    latestDataRef.current = data;
    setEditorData(data);
    setIsDirty(true);
    setMessage('');
  }

  async function handleSaveDraft(data = latestDataRef.current) {
    if (!accessToken) return setError('Mustandi salvestamiseks logi sisse päris adminikontoga.');
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await savePageDraft(data, accessToken);
      setIsDirty(false);
      setMessage('Mustand salvestatud. Avalik leht ei muutunud.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish(data = latestDataRef.current) {
    if (!accessToken) return setError('Lehe avaldamiseks logi sisse päris adminikontoga.');
    if (!window.confirm('Kas avaldada see leheversioon külastajatele?')) return;
    setIsPublishing(true);
    setError('');
    setMessage('');
    try {
      const page = await publishPage(data, accessToken);
      const published = validatePuckData(page?.published_data) || validatePuckData(data);
      setPublishedData(published);
      setIsDirty(false);
      setMessage('Leht avaldatud. Külastajad näevad nüüd seda versiooni.');
    } catch (publishError) {
      setError(publishError.message);
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleRestore() {
    if (!publishedData || !window.confirm('Kas asendada praegune mustand viimati avaldatud versiooniga?')) return;
    setIsSaving(true);
    setError('');
    try {
      await restorePublishedDraft(publishedData, accessToken);
      const restored = cloneHomePageData(publishedData);
      latestDataRef.current = restored;
      setEditorData(restored);
      setEditorKey((current) => current + 1);
      setIsDirty(false);
      setMessage('Mustand taastati avaldatud versioonist.');
    } catch (restoreError) {
      setError(restoreError.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <div className="puck-editor-loading">Laen visuaalset redaktorit...</div>;

  return (
    <div className="puck-editor-shell">
      {message ? <p className="success-message puck-editor-message">{message}</p> : null}
      {error ? <p className="error-message puck-editor-message">{error}</p> : null}
      <Puck
        key={editorKey}
        config={config}
        data={editorData}
        metadata={runtime}
        onChange={handleChange}
        onPublish={handlePublish}
        headerTitle="Räim Ruudus · Avaleht"
        headerPath="/"
        iframe={{ enabled: false }}
      >
        <ComposedPageEditor
          hasPublishedVersion={Boolean(publishedData)}
          isDirty={isDirty}
          isPublishing={isPublishing}
          isSaving={isSaving}
          onPreview={setPreviewData}
          onPublish={handlePublish}
          onRestore={handleRestore}
          onSaveDraft={handleSaveDraft}
          previewLang={previewLang}
          onPreviewLanguageChange={setPreviewLang}
          runtime={runtime}
        />
      </Puck>
      {previewData ? <EditorPreview content={content} data={previewData} galleryImages={galleryImages} lang={previewLang} onClose={() => setPreviewData(null)} onLanguageChange={setPreviewLang} posts={posts} /> : null}
    </div>
  );
}
