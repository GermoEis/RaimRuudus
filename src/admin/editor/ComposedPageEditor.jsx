import { createUsePuck, Puck } from '@puckeditor/core';
import { useEffect, useState } from 'react';
import EditorToolbar from './EditorToolbar.jsx';

const usePuckEditor = createUsePuck();

export default function ComposedPageEditor({
  hasPublishedVersion,
  isDirty,
  isPublishing,
  isSaving,
  onPreview,
  onPreviewLanguageChange,
  onPublish,
  onRestore,
  onSaveDraft,
  previewLang,
  runtime,
}) {
  const data = usePuckEditor((state) => state.appState.data);
  const selectedId = usePuckEditor((state) => state.selectedItem?.props?.id || '');
  const hasPast = usePuckEditor((state) => state.history.hasPast);
  const hasFuture = usePuckEditor((state) => state.history.hasFuture);
  const undo = usePuckEditor((state) => state.history.back);
  const redo = usePuckEditor((state) => state.history.forward);
  const [leftPanel, setLeftPanel] = useState('outline');
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(false);

  useEffect(() => {
    if (!selectedId) return;

    setIsRightOpen(true);
    const frame = window.requestAnimationFrame(() => {
      const anchor = runtime?.anchorById?.[selectedId];
      const selectedBlock = anchor ? document.getElementById(anchor) : null;
      selectedBlock?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [runtime, selectedId]);

  return (
    <div className="puck-composed-editor">
      <header className="puck-composed-header">
        <div className="puck-composed-tools">
          <button type="button" onClick={() => setIsLeftOpen((current) => !current)}>Plokid</button>
          <button type="button" onClick={() => setIsRightOpen((current) => !current)}>Seaded</button>
          <button type="button" onClick={undo} disabled={!hasPast} title="Võta muudatus tagasi">Tagasi</button>
          <button type="button" onClick={redo} disabled={!hasFuture} title="Taasta tagasivõetud muudatus">Edasi</button>
        </div>
        <EditorToolbar
          data={data}
          hasPublishedVersion={hasPublishedVersion}
          isDirty={isDirty}
          isPublishing={isPublishing}
          isSaving={isSaving}
          onPreview={onPreview}
          onPublish={onPublish}
          onRestore={onRestore}
          onSaveDraft={onSaveDraft}
          previewLang={previewLang}
          onPreviewLanguageChange={onPreviewLanguageChange}
        />
      </header>

      <div className="puck-composed-canvas">
        <Puck.Preview id="raim-ruudus-live-preview" />
      </div>

      <aside className={`puck-composed-panel is-left${isLeftOpen ? ' is-open' : ''}`} aria-label="Lehe plokid">
        <div className="puck-composed-panel-header">
          <div>
            <button className={leftPanel === 'outline' ? 'is-active' : ''} type="button" onClick={() => setLeftPanel('outline')}>Olemasolevad plokid</button>
            <button className={leftPanel === 'components' ? 'is-active' : ''} type="button" onClick={() => setLeftPanel('components')}>Lisa uus plokk</button>
          </div>
          <button type="button" onClick={() => setIsLeftOpen(false)} aria-label="Sulge plokkide paneel">Sulge</button>
        </div>
        <div className="puck-composed-panel-body">
          {leftPanel === 'components' ? <Puck.Components /> : <Puck.Outline />}
        </div>
      </aside>

      <aside className={`puck-composed-panel is-right${isRightOpen ? ' is-open' : ''}`} aria-label="Valitud ploki seaded">
        <div className="puck-composed-panel-header">
          <strong>Ploki seaded</strong>
          <button type="button" onClick={() => setIsRightOpen(false)} aria-label="Sulge seadete paneel">Sulge</button>
        </div>
        <div className="puck-composed-panel-body"><Puck.Fields /></div>
      </aside>
    </div>
  );
}
