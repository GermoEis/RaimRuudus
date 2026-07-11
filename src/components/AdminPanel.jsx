import { lazy, Suspense, useEffect, useState } from 'react';
import GalleryManager from './admin/GalleryManager.jsx';
import PostsManager from './admin/PostsManager.jsx';
import SiteSettingsManager from './admin/SiteSettingsManager.jsx';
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

const PageEditor = lazy(() => import('../admin/editor/PageEditor.jsx'));
const defaultAdminEmail = 'germoeismann1@gmail.com';

const views = [
  { id: 'editor', label: 'Muuda veebilehte', route: '/admin/editor' },
  { id: 'posts', label: 'Postitused', route: '/admin/posts' },
  { id: 'gallery', label: 'Galerii', route: '/admin/gallery' },
  { id: 'settings', label: 'Seaded', route: '/admin/settings' },
];

function canUseLocalDevAdmin() {
  return import.meta.env.DEV
    && typeof window !== 'undefined'
    && ['127.0.0.1', 'localhost'].includes(window.location.hostname)
    && new URLSearchParams(window.location.search).get('devAdmin') === '1';
}

function LoginField({ email, onChange }) {
  return <label className="admin-field"><span>E-post</span><input type="email" value={email} onChange={(event) => onChange(event.target.value)} /></label>;
}

function validateSettings(content) {
  const email = content.siteConfig?.contactEmail || '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Kontakti e-post ei ole korrektne.');
  const urls = [content.siteConfig?.social?.facebook, content.siteConfig?.social?.instagram, ...(content.siteConfig?.travel?.links || []).flatMap((link) => [link.url, link.enUrl])].filter(Boolean);
  urls.forEach((value) => {
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      throw new Error(`Link ei ole korrektne: ${value}`);
    }
  });
}

export default function AdminPanel({ fallbackContent = defaultContent, initialView = 'editor' }) {
  const [email, setEmail] = useState(defaultAdminEmail);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [content, setContent] = useState(() => mergeContent(fallbackContent));
  const [activeView, setActiveView] = useState(initialView);
  const [isEditorDirty, setIsEditorDirty] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const localDevAdmin = canUseLocalDevAdmin();

  useEffect(() => {
    let active = true;
    async function hydrate() {
      setIsLoading(true);
      setError('');
      try {
        const hashSession = consumeSessionFromHash();
        const currentSession = await ensureFreshSession(hashSession || getStoredSession());
        if (!currentSession?.accessToken) {
          if (localDevAdmin && active) setUser({ email: 'local-dev-admin@raimruudus.test' });
          return;
        }
        const currentUser = await getCurrentUser(currentSession.accessToken);
        const admin = currentUser?.email ? await fetchAdminUser(currentUser.email, currentSession.accessToken) : null;
        if (!admin) {
          clearStoredSession();
          throw new Error('Sellel kontol ei ole administraatori õigusi. Lisa e-post admin_users tabelisse.');
        }
        if (!active) return;
        setSession(currentSession);
        setUser(currentUser);
        try {
          setContent(await loadRemoteContent());
        } catch {
          setContent(mergeContent(fallbackContent));
          setStatus('Supabase’i üldsisu ei tulnud kätte. Kuvan praegust fallback-sisu.');
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    hydrate();
    return () => { active = false; };
  }, [fallbackContent, localDevAdmin]);

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setStatus('');
    try {
      await sendMagicLink(email.trim());
      setStatus('Kontrolli e-posti ja ava sisselogimislink.');
    } catch (loginError) {
      setError(loginError.message);
    }
  }

  async function handleSignOut() {
    await signOut(session?.accessToken);
    setSession(null);
    setUser(null);
    setStatus('');
  }

  function changeView(viewId) {
    const view = views.find((item) => item.id === viewId) || views[0];
    if (activeView === 'editor' && view.id !== 'editor' && isEditorDirty && !window.confirm('Sul on salvestamata lehemuudatusi. Kas lahkuda redaktorist?')) return;
    setActiveView(view.id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('route', view.route);
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    } catch {
      // The URL update is only for refresh-safe admin links.
    }
  }

  async function handleSettingsSave(nextContent) {
    validateSettings(nextContent);
    const currentSession = await ensureFreshSession(session || getStoredSession());
    if (!currentSession?.accessToken) throw new Error('Sessioon puudub. Logi uuesti sisse.');
    const merged = mergeContent(nextContent);
    await saveSiteContent(merged, currentSession.accessToken);
    setSession(currentSession);
    setContent(merged);
  }

  if (isLoading) return <main className="admin-shell"><div className="admin-login-card"><h1>Räim Ruudus admin</h1><p>Laen admini...</p></div></main>;

  if (!user) {
    return (
      <main className="admin-shell">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <h1>Räim Ruudus admin</h1>
          <p>Sisesta admini e-post. Supabase saadab sulle sisselogimislingi.</p>
          <LoginField email={email} onChange={setEmail} />
          <button className="button button-primary" type="submit">Saada sisselogimislink</button>
          {status ? <p className="success-message">{status}</p> : null}
          {error ? <p className="error-message">{error}</p> : null}
        </form>
      </main>
    );
  }

  return (
    <main className={`admin-shell${activeView === 'editor' ? ' is-visual-editor' : ''}`}>
      <header className="admin-topbar">
        <div><span>Sisse logitud</span><h1>Räim Ruudus admin</h1><p>{user.email}</p></div>
        <div className="admin-actions"><a className="button button-secondary" href={import.meta.env.BASE_URL || '/'}>Tagasi lehele</a><button className="button button-secondary" type="button" onClick={handleSignOut}>Logi välja</button></div>
      </header>
      <nav className="admin-tabs" aria-label="Admini vaated">
        {views.map((view) => <button className={`admin-tab-button${activeView === view.id ? ' is-active' : ''}`} type="button" key={view.id} onClick={() => changeView(view.id)}>{view.label}</button>)}
      </nav>
      {status ? <p className="success-message">{status}</p> : null}
      {error ? <p className="error-message">{error}</p> : null}

      {activeView === 'editor' ? <Suspense fallback={<div className="puck-editor-loading">Laen visuaalset redaktorit...</div>}><PageEditor accessToken={session?.accessToken} content={content} onDirtyChange={setIsEditorDirty} /></Suspense> : null}
      {activeView === 'posts' ? <PostsManager accessToken={session?.accessToken} /> : null}
      {activeView === 'gallery' ? <GalleryManager accessToken={session?.accessToken} /> : null}
      {activeView === 'settings' ? <SiteSettingsManager content={content} onSave={handleSettingsSave} /> : null}
    </main>
  );
}
