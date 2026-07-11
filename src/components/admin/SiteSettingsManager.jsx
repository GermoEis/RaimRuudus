import { useEffect, useState } from 'react';
import useUnsavedChangesWarning from '../../hooks/useUnsavedChangesWarning.js';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function Field({ label, value, onChange, multiline = false, type = 'text' }) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea rows="4" value={value || ''} onChange={(event) => onChange(event.target.value)} /> : <input type={type} value={value || ''} onChange={(event) => onChange(event.target.value)} />}</label>;
}

export default function SiteSettingsManager({ content, onSave }) {
  const [draft, setDraft] = useState(() => clone(content));
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useUnsavedChangesWarning(isDirty);

  useEffect(() => { setDraft(clone(content)); }, [content]);

  function updateSiteConfig(key, value) {
    setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, [key]: value } }));
    setIsDirty(true);
    setMessage('');
  }

  function updateNested(group, key, value) {
    setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, [group]: { ...current.siteConfig[group], [key]: value } } }));
    setIsDirty(true);
    setMessage('');
  }

  function updateTravelLink(index, key, value) {
    const links = [...(draft.siteConfig.travel.links || [])];
    links[index] = { ...links[index], [key]: value };
    updateNested('travel', 'links', links);
  }

  function updateFaq(index, key, value) {
    const faqItems = [...(draft.faqItems || [])];
    faqItems[index] = { ...faqItems[index], [key]: value };
    setDraft((current) => ({ ...current, faqItems }));
    setIsDirty(true);
    setMessage('');
  }

  function moveFaq(index, direction) {
    const targetIndex = index + direction;
    const faqItems = [...(draft.faqItems || [])];
    if (targetIndex < 0 || targetIndex >= faqItems.length) return;
    const [item] = faqItems.splice(index, 1);
    faqItems.splice(targetIndex, 0, item);
    setDraft((current) => ({ ...current, faqItems }));
    setIsDirty(true);
    setMessage('');
  }

  async function handleSave() {
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await onSave(draft);
      setIsDirty(false);
      setMessage('Seaded salvestatud.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="admin-card admin-manager-card">
      <div className="admin-manager-heading"><div><h2>Seaded</h2><p className="admin-note">Globaalsed kontaktandmed, laevalingid ja KKK. Avalehe tekstid ning paigutus on visuaalses redaktoris.</p></div><button className="button button-primary" type="button" onClick={handleSave} disabled={isSaving}>{isSaving ? 'Salvestan...' : 'Salvesta seaded'}</button></div>
      {message ? <p className="success-message">{message}</p> : null}
      {error ? <p className="error-message">{error}</p> : null}
      <div className="admin-grid">
        <div className="admin-settings-group">
          <h3>Kontakt ja sotsiaalmeedia</h3>
          <Field label="Nimi" value={draft.siteConfig.name} onChange={(value) => updateSiteConfig('name', value)} />
          <Field label="Slogan" value={draft.siteConfig.tagline} onChange={(value) => updateSiteConfig('tagline', value)} />
          <Field label="E-post" type="email" value={draft.siteConfig.contactEmail} onChange={(value) => updateSiteConfig('contactEmail', value)} />
          <Field label="Telefon" value={draft.siteConfig.phone} onChange={(value) => updateSiteConfig('phone', value)} />
          <Field label="Teine telefon" value={draft.siteConfig.altPhone} onChange={(value) => updateSiteConfig('altPhone', value)} />
          <Field label="Facebook" type="url" value={draft.siteConfig.social.facebook} onChange={(value) => updateNested('social', 'facebook', value)} />
          <Field label="Instagram" type="url" value={draft.siteConfig.social.instagram} onChange={(value) => updateNested('social', 'instagram', value)} />
        </div>
        <div className="admin-settings-group">
          <h3>Transport Naissaarele</h3>
          <Field label="Transpordi tekst" value={draft.siteConfig.travel.text} onChange={(value) => updateNested('travel', 'text', value)} multiline />
          {(draft.siteConfig.travel.links || []).map((link, index) => <div className="admin-list-item" key={`${link.label}-${index}`}><Field label="Nimi" value={link.label} onChange={(value) => updateTravelLink(index, 'label', value)} /><Field label="Eesti link" type="url" value={link.url} onChange={(value) => updateTravelLink(index, 'url', value)} /><Field label="Inglise link" type="url" value={link.enUrl || ''} onChange={(value) => updateTravelLink(index, 'enUrl', value)} /><button className="button button-danger" type="button" onClick={() => updateNested('travel', 'links', draft.siteConfig.travel.links.filter((_, itemIndex) => itemIndex !== index))}>Eemalda</button></div>)}
          <button className="button button-secondary" type="button" onClick={() => updateNested('travel', 'links', [...(draft.siteConfig.travel.links || []), { label: 'Uus link', url: 'https://', enUrl: '' }])}>Lisa laevalink</button>
        </div>
      </div>
      <div className="admin-settings-group">
        <h3>Korduma kippuvad küsimused</h3>
        <div className="admin-grid">
          {(draft.faqItems || []).map((item, index) => <div className="admin-list-item" key={`${item.question}-${index}`}><Field label="Küsimus" value={item.question} onChange={(value) => updateFaq(index, 'question', value)} /><Field label="Vastus" value={item.answer} onChange={(value) => updateFaq(index, 'answer', value)} multiline /><div className="admin-section-actions"><button className="button button-secondary" type="button" onClick={() => moveFaq(index, -1)} disabled={index === 0}>Üles</button><button className="button button-secondary" type="button" onClick={() => moveFaq(index, 1)} disabled={index === draft.faqItems.length - 1}>Alla</button><button className="button button-danger" type="button" onClick={() => { setDraft((current) => ({ ...current, faqItems: current.faqItems.filter((_, itemIndex) => itemIndex !== index) })); setIsDirty(true); }}>Eemalda</button></div></div>)}
        </div>
        <button className="button button-secondary" type="button" onClick={() => { setDraft((current) => ({ ...current, faqItems: [...(current.faqItems || []), { question: '', answer: '' }] })); setIsDirty(true); }}>Lisa küsimus</button>
      </div>
    </section>
  );
}
