import { useEffect, useMemo, useRef, useState } from 'react';
import { IslandMapDesign } from './AlternateDesigns.jsx';
import { defaultContent, loadRemoteContent, mergeContent } from '../data/contentStore.js';
import {
  clearStoredSession,
  consumeSessionFromHash,
  ensureFreshSession,
  fetchAdminUser,
  getCurrentUser,
  getStoredSession,
  saveSiteContent,
  sendMagicLink,
  signOut,
} from '../data/supabaseClient.js';

const allowedFallbackAdminEmail = 'germoeismann1@gmail.com';

const copy = {
  loginTitle: 'Räim Ruudus admin',
  loginLead: 'Sisesta admini e-post. Supabase saadab sulle sisselogimislingi.',
  email: 'E-post',
  sendLink: 'Saada sisselogimislink',
  linkSent: 'Kontrolli e-posti ja ava sisselogimislink.',
  signedIn: 'Sisse logitud',
  signOut: 'Logi välja',
  save: 'Salvesta muudatused',
  saved: 'Muudatused salvestatud.',
  appliedPreview: 'Muudatus rakendatud eelvaates. Live-lehe jaoks vajuta üleval "Salvesta muudatused".',
  unsaved: 'Sul on salvestamata muudatusi. Eelvaates on need näha, aga live-lehele jõuavad need alles pärast salvestamist.',
  loadRemoteFailed: 'Supabase sisu ei tulnud kätte, näitan praegust fallback-sisu.',
  notAdmin: 'See e-post ei ole admin_users tabelis lubatud.',
  invalidJson: 'JSON ei ole korrektne.',
};

const adminTabs = [
  { id: 'preview', label: 'Eelvaade' },
  { id: 'categories', label: 'Kategooriad' },
  { id: 'texts', label: 'Tekstid' },
  { id: 'links', label: 'Kontakt' },
  { id: 'faq', label: 'KKK' },
  { id: 'advanced', label: 'Täpsem' },
];

const sectionTypeLabels = {
  about: 'Meist plokk',
  route: 'Kuidas tulla plokk',
  bar: 'Baari / menüü plokk',
  exhibition: 'Näituste plokk',
  'lost-found': 'Kaotatud/leitud asjade plokk',
  contact: 'Kontakti plokk',
  custom: 'Uus sisublokk',
};

function canUseLocalDevAdmin() {
  return import.meta.env.DEV
    && typeof window !== 'undefined'
    && ['127.0.0.1', 'localhost'].includes(window.location.hostname)
    && new URLSearchParams(window.location.search).get('devAdmin') === '1';
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getValue(object, path) {
  return path.reduce((current, key) => current?.[key], object) ?? '';
}

function setValue(object, path, value) {
  const next = clone(object);
  let current = next;
  path.slice(0, -1).forEach((key) => {
    if (!current[key] || typeof current[key] !== 'object') current[key] = {};
    current = current[key];
  });
  current[path[path.length - 1]] = value;
  return next;
}

function isValidEmail(value) {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

function validateDraftContent(content) {
  const errors = [];
  const contactEmail = content.siteConfig?.contactEmail;
  const social = content.siteConfig?.social || {};
  const travelLinks = content.siteConfig?.travel?.links || [];

  if (!isValidEmail(contactEmail)) errors.push('Kontakti e-post ei ole korrektne.');
  if (!isValidHttpUrl(social.facebook)) errors.push('Facebooki link peab algama http:// või https://.');
  if (!isValidHttpUrl(social.instagram)) errors.push('Instagrami link peab algama http:// või https://.');

  travelLinks.forEach((link) => {
    if (!isValidHttpUrl(link.url)) errors.push(`Laevalingi "${link.label || 'nimetu'}" eesti link ei ole korrektne.`);
    if (!isValidHttpUrl(link.enUrl)) errors.push(`Laevalingi "${link.label || 'nimetu'}" inglise link ei ole korrektne.`);
  });

  return errors;
}

function TextField({ label, value, onChange, multiline = false }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? (
        <textarea rows="4" value={value || ''} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input value={value || ''} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function CheckboxField({ label, checked, onChange }) {
  return (
    <label className="admin-checkbox">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function Section({ title, children }) {
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function AdminPanel({ fallbackContent = defaultContent }) {
  const [email, setEmail] = useState(allowedFallbackAdminEmail);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [draft, setDraft] = useState(() => mergeContent(fallbackContent));
  const [jsonText, setJsonText] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [previewLang, setPreviewLang] = useState('et');
  const [activeTab, setActiveTab] = useState('preview');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [inlineEditor, setInlineEditor] = useState(null);
  const inlineEditorFieldRef = useRef(null);
  const adminEmail = user?.email || '';

  const faqItems = draft.faqItems || [];
  const travelLinks = draft.siteConfig?.travel?.links || [];
  const navSections = draft.navSections || [];
  const etCopy = draft.islandCopy?.et || {};
  const enCopy = draft.islandCopy?.en || {};

  const isAdmin = useMemo(() => Boolean(user), [user]);
  const localDevAdmin = canUseLocalDevAdmin();

  function replaceDraft(nextDraft, { markDirty = true } = {}) {
    const merged = mergeContent(nextDraft);
    setDraft(merged);
    setJsonText(JSON.stringify(merged, null, 2));
    setHasUnsavedChanges(markDirty);
    if (markDirty) setStatus('');
  }

  function update(path, value) {
    replaceDraft(setValue(draft, path, value));
  }

  function updateFaq(index, key, value) {
    const next = clone(draft);
    next.faqItems[index] = { ...next.faqItems[index], [key]: value };
    replaceDraft(next);
  }

  function addFaq() {
    replaceDraft({
      ...draft,
      faqItems: [...faqItems, { question: 'Uus küsimus', answer: 'Vastus.' }],
    });
  }

  function removeFaq(index) {
    replaceDraft({
      ...draft,
      faqItems: faqItems.filter((_, itemIndex) => itemIndex !== index),
    });
  }

  function updateTravelLink(index, key, value) {
    const next = clone(draft);
    next.siteConfig.travel.links[index] = { ...next.siteConfig.travel.links[index], [key]: value };
    replaceDraft(next);
  }

  function addTravelLink() {
    const next = clone(draft);
    next.siteConfig.travel.links = [...travelLinks, { label: 'Uus link', url: 'https://' }];
    replaceDraft(next);
  }

  function removeTravelLink(index) {
    const next = clone(draft);
    next.siteConfig.travel.links = travelLinks.filter((_, itemIndex) => itemIndex !== index);
    replaceDraft(next);
  }

  function updateNavSection(index, key, value) {
    const next = clone(draft);
    next.navSections[index] = { ...next.navSections[index], [key]: value };
    replaceDraft(next);
  }

  function updateNavLocalizedField(index, key, lang, value) {
    const next = clone(draft);
    const currentValue = next.navSections[index]?.[key] || {};
    next.navSections[index] = {
      ...next.navSections[index],
      [key]: {
        ...(typeof currentValue === 'object' ? currentValue : { et: currentValue }),
        [lang]: value,
      },
    };
    replaceDraft(next);
  }

  function addNavSection() {
    const next = clone(draft);
    const id = `custom-${Date.now()}`;
    next.navSections = [
      ...navSections,
      {
        id,
        type: 'custom',
        anchor: `map-custom-${id}`,
        visible: false,
        label: { et: 'Uus kategooria', en: 'New section' },
        title: { et: 'Uus kategooria', en: 'New section' },
        text: { et: 'Kirjuta siia uue kategooria tekst.', en: 'Write the new section text here.' },
      },
    ];
    replaceDraft(next);
  }

  function removeNavSection(index) {
    replaceDraft({
      ...draft,
      navSections: navSections.filter((_, itemIndex) => itemIndex !== index),
    });
  }

  function moveNavSection(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= navSections.length) return;

    const next = clone(draft);
    const nextSections = [...navSections];
    const [section] = nextSections.splice(index, 1);
    nextSections.splice(targetIndex, 0, section);
    next.navSections = nextSections;
    replaceDraft(next);
  }

  function handlePreviewTextEdit(path, value, options = {}) {
    if (!Array.isArray(path) || path.includes(-1)) return;
    if (options.openEditor) {
      setInlineEditor({ path, value, multiline: Boolean(options.multiline) });
      return;
    }
    update(path, value);
  }

  function applyInlineEditor() {
    if (!inlineEditor?.path) return;
    const nextValue = inlineEditorFieldRef.current?.value?.trim() || '';
    if (nextValue) update(inlineEditor.path, nextValue);
    setInlineEditor(null);
    setStatus(copy.appliedPreview);
  }

  async function hydrateAdmin() {
    setIsLoading(true);
    setError('');
    setStatus('');

    try {
      const hashSession = consumeSessionFromHash();
      const activeSession = await ensureFreshSession(hashSession || getStoredSession());

      if (!activeSession?.accessToken) {
        replaceDraft(fallbackContent, { markDirty: false });
        if (localDevAdmin) {
          setUser({ email: 'local-dev-admin@raimruudus.test' });
          setSession(null);
        }
        return;
      }

      const currentUser = await getCurrentUser(activeSession.accessToken);
      const currentEmail = currentUser?.email;
      const admin = currentEmail ? await fetchAdminUser(currentEmail, activeSession.accessToken) : null;

      if (!admin && currentEmail !== allowedFallbackAdminEmail) {
        clearStoredSession();
        setError(copy.notAdmin);
        return;
      }

      setSession(activeSession);
      setUser(currentUser);

      try {
        replaceDraft(await loadRemoteContent(), { markDirty: false });
      } catch {
        replaceDraft(fallbackContent, { markDirty: false });
        setStatus(copy.loadRemoteFailed);
      }
    } catch (adminError) {
      setError(adminError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setStatus('');

    try {
      await sendMagicLink(email.trim());
      setStatus(copy.linkSent);
    } catch (loginError) {
      setError(loginError.message);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setError('');
    setStatus('');

    try {
      const activeSession = await ensureFreshSession(session);
      if (!activeSession?.accessToken && !localDevAdmin) throw new Error('Sessioon puudub. Logi uuesti sisse.');
      const parsed = JSON.parse(jsonText);
      const merged = mergeContent(parsed);
      const validationErrors = validateDraftContent(merged);
      if (validationErrors.length) throw new Error(validationErrors.join(' '));
      if (localDevAdmin) {
        replaceDraft(merged, { markDirty: false });
        setStatus(copy.saved);
        return;
      }
      await saveSiteContent(merged, activeSession.accessToken);
      setSession(activeSession);
      replaceDraft(merged, { markDirty: false });
      setStatus(copy.saved);
    } catch (saveError) {
      setError(saveError instanceof SyntaxError ? copy.invalidJson : saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut(session?.accessToken);
    setSession(null);
    setUser(null);
    setStatus('');
    replaceDraft(fallbackContent, { markDirty: false });
  }

  useEffect(() => {
    hydrateAdmin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <main className="admin-shell">
        <div className="admin-login-card">
          <h1>{copy.loginTitle}</h1>
          <p>Laen adminit...</p>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="admin-shell">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <h1>{copy.loginTitle}</h1>
          <p>{copy.loginLead}</p>
          <TextField label={copy.email} value={email} onChange={setEmail} />
          <button className="button button-primary" type="submit">{copy.sendLink}</button>
          {status && <p className="success-message">{status}</p>}
          {error && <p className="error-message">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <div>
          <span>{copy.signedIn}</span>
          <h1>Räim Ruudus admin</h1>
          <p>{adminEmail}</p>
        </div>
        <div className="admin-actions">
          <a className="button button-secondary" href="./">Tagasi lehele</a>
          <button className="button button-secondary" type="button" onClick={handleSignOut}>{copy.signOut}</button>
          <button className="button button-primary" type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Salvestan...' : copy.save}
          </button>
        </div>
      </header>

      {status && <p className="success-message">{status}</p>}
      {error && <p className="error-message">{error}</p>}
      {hasUnsavedChanges && <p className="admin-unsaved-banner">{copy.unsaved}</p>}
      <nav className="admin-tabs" aria-label="Admini vaated">
        {adminTabs.map((tab) => (
          <button
            className={`admin-tab-button${activeTab === tab.id ? ' is-active' : ''}`}
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {inlineEditor && (
        <div className="admin-edit-modal" role="dialog" aria-modal="true" aria-label="Teksti muutmine">
          <div className="admin-edit-modal-panel">
            <div>
              <h2>Muuda teksti</h2>
              <p>Muudatus läheb eelvaatesse pärast rakendamist. Lõplikuks salvestuseks vajuta üleval salvesta.</p>
            </div>
            {inlineEditor.multiline ? (
              <textarea
                autoFocus
                className="admin-edit-modal-field"
                defaultValue={inlineEditor.value}
                dir="ltr"
                ref={inlineEditorFieldRef}
                rows="7"
              />
            ) : (
              <input
                autoFocus
                className="admin-edit-modal-field"
                defaultValue={inlineEditor.value}
                dir="ltr"
                ref={inlineEditorFieldRef}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') applyInlineEditor();
                }}
              />
            )}
            <div className="admin-edit-modal-actions">
              <button className="button button-secondary" type="button" onClick={() => setInlineEditor(null)}>Tühista</button>
              <button className="button button-primary" type="button" onClick={applyInlineEditor}>Rakenda</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'preview' && (
      <section className="admin-preview-card">
        <div className="admin-preview-header">
          <div>
            <h2>Lehe eelvaade</h2>
            <p>Topeltklõps tekstil avab muutmisakna. Pärast rakendamist vajuta üleval salvesta, et muudatus live-lehele jõuaks.</p>
          </div>
          <div className="admin-preview-language" aria-label="Eelvaate keel">
            <button className={previewLang === 'et' ? 'is-active' : ''} type="button" onClick={() => setPreviewLang('et')}>EE</button>
            <button className={previewLang === 'en' ? 'is-active' : ''} type="button" onClick={() => setPreviewLang('en')}>ENG</button>
          </div>
        </div>
        <div className="admin-preview-frame">
          <IslandMapDesign
            content={draft}
            lang={previewLang}
            onLanguageChange={setPreviewLang}
            onTextEdit={handlePreviewTextEdit}
          />
        </div>
      </section>
      )}

      {activeTab !== 'preview' && activeTab !== 'advanced' && (
      <div className="admin-grid">
        {activeTab === 'links' && (
        <Section title="Üldinfo ja kontakt">
          <TextField label="Nimi" value={getValue(draft, ['siteConfig', 'name'])} onChange={(value) => update(['siteConfig', 'name'], value)} />
          <TextField label="Slogan" value={getValue(draft, ['siteConfig', 'tagline'])} onChange={(value) => update(['siteConfig', 'tagline'], value)} />
          <TextField label="E-post" value={getValue(draft, ['siteConfig', 'contactEmail'])} onChange={(value) => update(['siteConfig', 'contactEmail'], value)} />
          <TextField label="Telefon" value={getValue(draft, ['siteConfig', 'phone'])} onChange={(value) => update(['siteConfig', 'phone'], value)} />
          <TextField label="Teine telefon" value={getValue(draft, ['siteConfig', 'altPhone'])} onChange={(value) => update(['siteConfig', 'altPhone'], value)} />
          <TextField label="Facebook" value={getValue(draft, ['siteConfig', 'social', 'facebook'])} onChange={(value) => update(['siteConfig', 'social', 'facebook'], value)} />
          <TextField label="Instagram" value={getValue(draft, ['siteConfig', 'social', 'instagram'])} onChange={(value) => update(['siteConfig', 'social', 'instagram'], value)} />
        </Section>
        )}

        {activeTab === 'categories' && (
        <Section title="Kategooriad">
          <p className="admin-note">
            Siit saad muuta vasakul olevate kategooriate nimesid, järjekorda ja nähtavust. Peidetud kategooriat ei näidata lehel.
          </p>
          <div className="admin-list">
            {navSections.map((section, index) => {
              const canRemoveSection = section.type === 'custom' || section.id?.startsWith('custom-');

              return (
              <div className="admin-list-item" key={section.id}>
                <div className="admin-list-item-header">
                  <strong>{section.label?.et || section.id}</strong>
                  <span>{sectionTypeLabels[section.type] || 'Sisublokk'}</span>
                </div>
                <CheckboxField
                  label="Nähtav vasakul pool lehel"
                  checked={section.visible !== false}
                  onChange={(checked) => updateNavSection(index, 'visible', checked)}
                />
                <TextField label="Nimi eesti keeles" value={section.label?.et || ''} onChange={(value) => updateNavLocalizedField(index, 'label', 'et', value)} />
                <TextField label="Nimi inglise keeles" value={section.label?.en || ''} onChange={(value) => updateNavLocalizedField(index, 'label', 'en', value)} />
                {section.type === 'custom' && (
                  <>
                    <TextField label="Pealkiri eesti keeles" value={section.title?.et || ''} onChange={(value) => updateNavLocalizedField(index, 'title', 'et', value)} />
                    <TextField label="Pealkiri inglise keeles" value={section.title?.en || ''} onChange={(value) => updateNavLocalizedField(index, 'title', 'en', value)} />
                    <TextField label="Tekst eesti keeles" value={section.text?.et || ''} onChange={(value) => updateNavLocalizedField(index, 'text', 'et', value)} multiline />
                    <TextField label="Tekst inglise keeles" value={section.text?.en || ''} onChange={(value) => updateNavLocalizedField(index, 'text', 'en', value)} multiline />
                  </>
                )}
                <div className="admin-section-actions">
                  <button className="button button-secondary" type="button" onClick={() => moveNavSection(index, -1)} disabled={index === 0}>Üles</button>
                  <button className="button button-secondary" type="button" onClick={() => moveNavSection(index, 1)} disabled={index === navSections.length - 1}>Alla</button>
                  {canRemoveSection ? (
                    <button className="button button-secondary" type="button" onClick={() => removeNavSection(index)}>Kustuta</button>
                  ) : (
                    <span className="admin-protected-note">Põhikategooriat ei kustutata siit.</span>
                  )}
                </div>
              </div>
              );
            })}
            <button className="button button-secondary" type="button" onClick={addNavSection}>Lisa uus peidetud kategooria</button>
          </div>
        </Section>
        )}

        {activeTab === 'texts' && (
        <>
        <Section title="Sektsioonide tekstid">
          <TextField label="Meist sektsiooni pealkiri" value={etCopy.aboutTitle} onChange={(value) => update(['islandCopy', 'et', 'aboutTitle'], value)} />
          <TextField label="Meist tekst" value={etCopy.aboutText} onChange={(value) => update(['islandCopy', 'et', 'aboutText'], value)} multiline />
          <TextField label="Kaotatud/leitud pealkiri" value={etCopy.lostFoundTitle} onChange={(value) => update(['islandCopy', 'et', 'lostFoundTitle'], value)} />
          <TextField label="Kaotatud/leitud tekst" value={etCopy.lostFoundText} onChange={(value) => update(['islandCopy', 'et', 'lostFoundText'], value)} multiline />
        </Section>

        <Section title="Transport ja lahtiolek">
          <TextField label="Transpordi tekst" value={getValue(draft, ['siteConfig', 'travel', 'text'])} onChange={(value) => update(['siteConfig', 'travel', 'text'], value)} multiline />
          <TextField label="Avatuse pealkiri" value={etCopy.route2} onChange={(value) => update(['islandCopy', 'et', 'route2'], value)} />
          <TextField label="Avatuse tekst" value={etCopy.route2Text} onChange={(value) => update(['islandCopy', 'et', 'route2Text'], value)} multiline />
          <TextField label="Näitus pealkiri" value={etCopy.route3} onChange={(value) => update(['islandCopy', 'et', 'route3'], value)} />
          <TextField label="Näitus tekst" value={etCopy.route3Text} onChange={(value) => update(['islandCopy', 'et', 'route3Text'], value)} multiline />
          <div className="admin-list">
            <h3>Laevalingid</h3>
            {travelLinks.map((link, index) => (
              <div className="admin-list-item" key={`${link.label}-${index}`}>
                <TextField label="Nimi" value={link.label} onChange={(value) => updateTravelLink(index, 'label', value)} />
                <TextField label="Eesti link" value={link.url} onChange={(value) => updateTravelLink(index, 'url', value)} />
                <TextField label="Inglise link" value={link.enUrl || ''} onChange={(value) => updateTravelLink(index, 'enUrl', value)} />
                <button className="button button-secondary" type="button" onClick={() => removeTravelLink(index)}>Eemalda</button>
              </div>
            ))}
            <button className="button button-secondary" type="button" onClick={addTravelLink}>Lisa laevalink</button>
          </div>
        </Section>

        <Section title="Üritused">
          <TextField label="Ploki pealkiri" value={etCopy.eventsTitle} onChange={(value) => update(['islandCopy', 'et', 'eventsTitle'], value)} />
          <TextField label="Esimese kaardi pealkiri" value={etCopy.eventTitle1} onChange={(value) => update(['islandCopy', 'et', 'eventTitle1'], value)} />
          <TextField label="Esimese kaardi tekst" value={etCopy.eventText1} onChange={(value) => update(['islandCopy', 'et', 'eventText1'], value)} multiline />
          <TextField label="Teise kaardi pealkiri" value={etCopy.eventTitle2} onChange={(value) => update(['islandCopy', 'et', 'eventTitle2'], value)} />
          <TextField label="Teise kaardi tekst" value={etCopy.eventText2} onChange={(value) => update(['islandCopy', 'et', 'eventText2'], value)} multiline />
        </Section>
        </>
        )}

        {activeTab === 'faq' && (
        <Section title="KKK">
          <div className="admin-list">
            {faqItems.map((item, index) => (
              <div className="admin-list-item" key={`${item.question}-${index}`}>
                <TextField label="Küsimus" value={item.question} onChange={(value) => updateFaq(index, 'question', value)} />
                <TextField label="Vastus" value={item.answer} onChange={(value) => updateFaq(index, 'answer', value)} multiline />
                <button className="button button-secondary" type="button" onClick={() => removeFaq(index)}>Eemalda</button>
              </div>
            ))}
            <button className="button button-secondary" type="button" onClick={addFaq}>Lisa KKK</button>
          </div>
        </Section>
        )}

        {activeTab === 'texts' && (
        <Section title="Inglise tekstid">
          <TextField label="About tekst" value={enCopy.aboutText} onChange={(value) => update(['islandCopy', 'en', 'aboutText'], value)} multiline />
          <TextField label="Lost/found tekst" value={enCopy.lostFoundText} onChange={(value) => update(['islandCopy', 'en', 'lostFoundText'], value)} multiline />
          <TextField label="Events pealkiri" value={enCopy.eventsTitle} onChange={(value) => update(['islandCopy', 'en', 'eventsTitle'], value)} />
        </Section>
        )}
      </div>
      )}

      {activeTab === 'advanced' && (
      <details className="admin-card admin-json-details">
        <summary>Täielik sisu JSON</summary>
        <p className="admin-note">Siit saab muuta kõike korraga. Kui vormid ei kata mõnda välja, muuda seda siin.</p>
        <textarea
          className="admin-json"
          value={jsonText}
          onChange={(event) => {
            setJsonText(event.target.value);
            setHasUnsavedChanges(true);
            setStatus('');
          }}
          spellCheck="false"
        />
      </details>
      )}
    </main>
  );
}

export default AdminPanel;
