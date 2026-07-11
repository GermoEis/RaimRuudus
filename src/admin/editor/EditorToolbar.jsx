export default function EditorToolbar({
  data,
  hasPublishedVersion,
  isDirty,
  isPublishing,
  isSaving,
  onPreview,
  onPublish,
  onRestore,
  onSaveDraft,
  previewLang,
  onPreviewLanguageChange,
}) {
  return (
    <div className="puck-editor-toolbar">
      <span className={`puck-editor-save-state${isDirty ? ' is-dirty' : ''}`}>{isDirty ? 'Salvestamata muudatused' : 'Muudatused salvestatud'}</span>
      <div className="puck-editor-language" aria-label="Eelvaate keel">
        <button className={previewLang === 'et' ? 'is-active' : ''} type="button" onClick={() => onPreviewLanguageChange('et')}>EE</button>
        <button className={previewLang === 'en' ? 'is-active' : ''} type="button" onClick={() => onPreviewLanguageChange('en')}>ENG</button>
      </div>
      <button type="button" onClick={() => onPreview(data)}>Eelvaade</button>
      <button type="button" onClick={onRestore} disabled={!hasPublishedVersion || isSaving || isPublishing}>Taasta avaldatud versioon</button>
      <button type="button" onClick={() => onSaveDraft(data)} disabled={isSaving || isPublishing}>{isSaving ? 'Salvestan...' : 'Salvesta mustand'}</button>
      <button className="is-primary" type="button" onClick={() => onPublish(data)} disabled={isSaving || isPublishing}>{isPublishing ? 'Avaldan...' : 'Avalda'}</button>
    </div>
  );
}
