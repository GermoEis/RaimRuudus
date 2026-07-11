import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Section from './components/Section.jsx';
import DrinksMenu from './components/DrinksMenu.jsx';
import Exhibition from './components/Exhibition.jsx';
import ContactForm from './components/ContactForm.jsx';
import { PosterDesign } from './components/AlternateDesigns.jsx';
import Footer from './components/Footer.jsx';
import PostDetail from './components/posts/PostDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import { loadEditableContent, loadRemoteContent, saveEditableContent } from './data/contentStore.js';
import { localizeContent, normalizeLanguage } from './data/language.js';
import { fetchGalleryImages } from './services/galleryService.js';
import { fetchPublishedPosts } from './services/postsService.js';

const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'));

const quickLinks = [
  { title: 'Laevaga kohale', text: 'Naissaarele saab laevaga. Vaata ajad enne tulekut üle.', href: '#kuidas-tulla' },
  { title: 'Joogid', text: 'Õlled, siidrid, kokteilid, kangemad ja alkoholivabad joogid.', href: '#baar' },
  { title: 'Üritused', text: 'Sünnipäevad, suvepäevad, firmaüritused ja sõprade kokkutulekud.', href: '#uritused' },
  { title: 'Kontakt', text: 'Küsi lahtioleku, grupi või külastuse kohta.', href: '#kontakt' },
];

function formatPhone(phone = '') {
  const normalized = String(phone).replace(/\s+/g, '');

  if (normalized.startsWith('+372')) {
    const local = normalized.slice(4);

    if (local.length === 7) return `+372 ${local.slice(0, 3)} ${local.slice(3)}`;
    if (local.length === 8) return `+372 ${local.slice(0, 4)} ${local.slice(4)}`;
  }

  return phone;
}

function MainDesign({ content, lang = 'et', onLanguageChange }) {
  const { siteConfig, galleryItems, faqItems, drinkCategories } = content;

  return (
    <>
      <Header siteConfig={siteConfig} lang={lang} onLanguageChange={onLanguageChange} />
      <main>
        <Hero lang={lang} />

        <Section
          id="avaleht"
          eyebrow="Tere tulemast"
          title="Väike paik suure mere ääres"
          lead="Räim Ruudus on väike baar suure mere ääres, kus saab võtta aja maha, juua midagi head ja olla päriselt saarel."
        >
          <div className="opening-strip" id="kuidas-tulla" aria-label="Lahtioleku info">
            <div>
              <span className="opening-icon">Info</span>
              <strong>{siteConfig.openingInfo.title}</strong>
            </div>
            <p>{siteConfig.openingInfo.exhibition}</p>
            <p>{siteConfig.openingInfo.appointment}</p>
          </div>

          <div className="intro-grid">
            <div className="intro-copy">
              <p>
                Lokaal sobib peatuspaigaks matkajale, suvisele seltskonnale ja kõigile,
                kes tahavad Naissaarel korraks maha istuda. Valikus on õlled, siidrid,
                karastusjoogid, kokteilid ja kangemad joogid.
              </p>
              <p>
                Siin ei pea kiirustama. Tule enne jalutuskäiku, pärast sadamasse jõudmist
                või õhtul, kui saar hakkab vaiksemaks jääma.
              </p>
            </div>
            <div className="atmosphere-panel">
              <span>Atmosfäär</span>
              <p>
                Räim Ruudus on väike baar suure mere ääres, kus saab võtta aja maha,
                nautida meretuult, külma jooki ja saare rahulikku olemist. Oodatud on
                sõbrad, pered, matkajad ja neljajalgsed kaaslased.
              </p>
            </div>
          </div>

          <div className="quick-links" aria-label="Kiirlingid">
            {quickLinks.map((link) => (
              <a className="quick-link" href={link.href} key={link.title}>
                <span>{link.title}</span>
                <p>{link.text}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section
          id="baar"
          eyebrow="Baar / joogid"
          title="Joogid saarepäeva ja õhtuse jutu kõrvale"
          lead="Baaritahvli stiilis menüü teeb kategooriad kiiresti loetavaks nii telefonis kui ka arvutis."
          tone="sand"
        >
          <DrinksMenu categories={drinkCategories} lang={lang} />
        </Section>

        <Exhibition lang={lang} />

        <Section
          id="uritused"
          eyebrow="Üritused ja seltskonnad"
          title="Korralda oma sündmus Naissaarel"
          lead={'Otsid erilist kohta sünnipäevaks, suvepäevaks, firmaürituseks või sõprade kokkutulekuks? Räim Ruudus pakub hubast saareõhkkonda, baari, grilli kasutamise võimalust ja näitust "Meri tõi".'}
        >
          <div className="private-events-layout">
            <article className="event-card">
              <span className="event-label">Eraüritused ja grupid</span>
              <h3>Tule oma seltskonnaga Räim Ruudusesse</h3>
              <p>
                Meie juures saab korraldada väiksemaid sündmusi, pidusid ja kokkusaamisi.
                Kirjuta meile, räägi oma plaanist ja leiame koos sobiva lahenduse.
              </p>

              <div className="event-types">
                <span>Sünnipäevad</span>
                <span>Suvepäevad</span>
                <span>Firmaüritused</span>
                <span>Sõprade kokkutulekud</span>
                <span>Grilliõhtud</span>
                <span>Väiksemad eraüritused</span>
              </div>

              <a className="button button-primary" href="#kontakt">
                Küsi pakkumist
              </a>
            </article>

            <article className="event-card">
              <span className="event-label">Naissaare atmosfäär</span>
              <h3>Meri, baar ja rahulik saareolemine</h3>
              <p>
                Sobib hästi päevaks, kus tahad olla mandri mürast eemal — võtta aja maha,
                nautida jooke, grillida, vaadata näitust või lihtsalt oma inimestega koos olla.
              </p>
            </article>
          </div>
        </Section>

        <Section
          id="praktiline-info"
          eyebrow="Praktiline info"
          title="KKK enne saarele tulekut"
          lead="Kiired vastused maksmise, laste, koerte, gruppide, näituse ja kohalesõidu kohta."
          tone="sand"
        >
          <div className="faq-grid">
            {faqItems.map((item, index) => (
              <article className="faq-card" key={`${item.question}-${index}`}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="kontakt"
          eyebrow="Kontakt"
          title="Küsi lahtioleku, ürituse või külastuse kohta"
          lead="Räim Ruudus asub Naissaarel ja on avatud hooajaliselt ning sündmuste ajal."
          tone="green"
        >
          <div className="contact-layout">
            <ContactForm lang={lang} />
            <aside className="contact-panel" aria-label="Kontaktinfo">
              <div>
                <h3>Asukoht</h3>
                <p>Naissaar</p>
              </div>
              <div>
                <h3>Lahtiolekuajad</h3>
                <p>{siteConfig.openingInfo.title}.</p>
                <p>{siteConfig.openingInfo.exhibition}</p>
              </div>
              <div>
                <h3>Kontaktandmed</h3>
                <p>E-post: <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a></p>
                <p>Telefon: <a href={`tel:${siteConfig.phone}`}>{formatPhone(siteConfig.phone)}</a></p>
              </div>
              <div>
                <h3>Sotsiaalmeedia</h3>
                <div className="social-links">
                  <a href={siteConfig.social.facebook} target="_blank" rel="noreferrer">
                    Facebook
                  </a>
                  <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer">
                    Instagram
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </Section>

      </main>
      <Footer siteConfig={siteConfig} lang={lang} />
    </>
  );
}

const languageStorageKey = 'raimRuudusLanguage';
const defaultCanonicalUrl = 'https://www.raimruudus.ee/';

const pageMeta = {
  et: {
    title: 'Räim Ruudus | Naissaare baar, joogid, näitus ja sündmused',
    description: 'Räim Ruudus on Naissaare väike baar suure mere ääres: joogid, menüü, näitus Meri tõi ja eraüritused.',
    locale: 'et_EE',
  },
  en: {
    title: 'Räim Ruudus | Naissaar bar, drinks, exhibition and private events',
    description: 'Räim Ruudus is a small seaside bar on Naissaar with drinks, a menu, the Meri tõi exhibition and private events.',
    locale: 'en_US',
  },
};

function normalizeCanonicalBase(url = defaultCanonicalUrl) {
  const base = String(url || defaultCanonicalUrl).trim();
  return base.endsWith('/') ? base : `${base}/`;
}

function getAbsoluteLanguageUrl(language = 'et', canonicalBase = defaultCanonicalUrl) {
  const url = new URL(normalizeCanonicalBase(canonicalBase));
  if (normalizeLanguage(language) === 'en') {
    url.searchParams.set('lang', 'en');
  } else {
    url.searchParams.delete('lang');
  }
  return url.toString();
}

function getCurrentLanguageUrl(language = 'et') {
  const url = new URL(window.location.href);
  if (normalizeLanguage(language) === 'en') {
    url.searchParams.set('lang', 'en');
  } else {
    url.searchParams.delete('lang');
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

function syncCurrentUrlWithLanguage(language = 'et') {
  try {
    if (getRoutePath() === '/en') return;

    const normalized = normalizeLanguage(language);
    const currentLangParam = new URLSearchParams(window.location.search).get('lang');
    if ((normalized === 'en' && currentLangParam !== 'en') || (normalized === 'et' && currentLangParam)) {
      window.history.replaceState(null, '', getCurrentLanguageUrl(normalized));
    }
  } catch {
    // URL sync is progressive enhancement for shareable language links.
  }
}

function hasSupabaseAuthHash() {
  if (!window.location.hash) return false;
  const params = new URLSearchParams(window.location.hash.slice(1));
  return Boolean(params.get('access_token'));
}

function getRoutePath() {
  const routedPath = new URLSearchParams(window.location.search).get('route');

  if (routedPath) {
    const route = routedPath.startsWith('/') ? routedPath : `/${routedPath}`;
    return route.replace(/\/$/, '') || '/';
  }

  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || '/' : path;
}

function setMetaContent(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.setAttribute('content', value);
}

function setLinkHref(selector, attributes, href) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('link');
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

function updateSeoHead(language, canonicalBase) {
  const activeMeta = pageMeta[normalizeLanguage(language)] || pageMeta.et;
  const etUrl = getAbsoluteLanguageUrl('et', canonicalBase);
  const enUrl = getAbsoluteLanguageUrl('en', canonicalBase);
  const pageUrl = normalizeLanguage(language) === 'en' ? enUrl : etUrl;

  document.documentElement.lang = normalizeLanguage(language) === 'en' ? 'en' : 'et';
  document.title = activeMeta.title;
  setMetaContent('meta[name="description"]', activeMeta.description);
  setMetaContent('meta[property="og:locale"]', activeMeta.locale);
  setMetaContent('meta[property="og:title"]', activeMeta.title);
  setMetaContent('meta[property="og:description"]', activeMeta.description);
  setMetaContent('meta[property="og:url"]', pageUrl);
  setMetaContent('meta[name="twitter:title"]', activeMeta.title);
  setMetaContent('meta[name="twitter:description"]', activeMeta.description);

  setLinkHref('link[rel="canonical"]', { rel: 'canonical' }, pageUrl);
  setLinkHref('link[rel="alternate"][hreflang="et"]', { rel: 'alternate', hreflang: 'et' }, etUrl);
  setLinkHref('link[rel="alternate"][hreflang="en"]', { rel: 'alternate', hreflang: 'en' }, enUrl);
  setLinkHref('link[rel="alternate"][hreflang="x-default"]', { rel: 'alternate', hreflang: 'x-default' }, etUrl);
}

const analyticsScriptId = 'raim-ruudus-analytics';

function updateAnalytics(analytics = {}) {
  const existingScript = document.getElementById(analyticsScriptId);
  if (existingScript) existingScript.remove();

  const provider = String(analytics.provider || 'none').toLowerCase();

  if (provider === 'plausible' && analytics.domain) {
    const script = document.createElement('script');
    script.id = analyticsScriptId;
    script.defer = true;
    script.src = analytics.scriptUrl || 'https://plausible.io/js/script.js';
    script.setAttribute('data-domain', analytics.domain);
    document.head.appendChild(script);
  }

  if (provider === 'goatcounter' && analytics.scriptUrl) {
    const script = document.createElement('script');
    script.id = analyticsScriptId;
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.setAttribute('data-goatcounter', analytics.scriptUrl);
    document.head.appendChild(script);
  }
}

function getInitialLanguage() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = normalizeLanguage(params.get('lang'));
  if (params.get('lang')) return fromUrl;

  if (getRoutePath() === '/en') return 'en';

  try {
    const saved = window.localStorage.getItem(languageStorageKey);
    if (saved) return normalizeLanguage(saved);
  } catch {
    // Ignore storage errors and fall back to Estonian.
  }

  return 'et';
}

function App() {
  const [lang, setLang] = useState(getInitialLanguage());
  const [baseContent, setBaseContent] = useState(() => loadEditableContent());
  const [galleryImages, setGalleryImages] = useState([]);
  const [posts, setPosts] = useState([]);
  const params = new URLSearchParams(window.location.search);
  const design = params.get('design');
  const content = useMemo(() => localizeContent(baseContent, lang), [baseContent, lang]);
  const analyticsConfig = content.siteConfig.analytics || {};

  function handleLanguageChange(nextLanguage) {
    const language = normalizeLanguage(nextLanguage);
    setLang(language);

    try {
      window.history.replaceState(null, '', getCurrentLanguageUrl(language));
    } catch {
      // URL updates are only for shareable language links.
    }
  }

  useEffect(() => {
    let isMounted = true;

    loadRemoteContent()
      .then((remoteContent) => {
        if (isMounted) {
          setBaseContent(remoteContent);
          saveEditableContent(remoteContent);
        }
      })
      .catch(() => {
        // Static content remains the fallback if Supabase is unavailable or not initialized.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      fetchGalleryImages(),
      fetchPublishedPosts(),
    ]).then(([galleryResult, postsResult]) => {
      if (!isMounted) return;
      if (galleryResult.status === 'fulfilled') setGalleryImages(galleryResult.value);
      if (postsResult.status === 'fulfilled') setPosts(postsResult.value);
    });

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const language = normalizeLanguage(lang);
    syncCurrentUrlWithLanguage(language);
    if (!getRoutePath().startsWith('/postitus/')) {
      updateSeoHead(language, content.siteConfig.canonicalUrl);
    }
    updateAnalytics(analyticsConfig);

    try {
      window.localStorage.setItem(languageStorageKey, language);
    } catch {
      // Language persistence is optional.
    }
  }, [lang, content.siteConfig.canonicalUrl, analyticsConfig.provider, analyticsConfig.domain, analyticsConfig.scriptUrl]);

  const routePath = getRoutePath();

  if (routePath.startsWith('/admin') || hasSupabaseAuthHash()) {
    const requestedView = routePath.split('/')[2];
    const initialView = ['editor', 'posts', 'gallery', 'settings'].includes(requestedView) ? requestedView : 'editor';
    return <Suspense fallback={<main className="admin-shell"><div className="admin-login-card"><p>Laen admini...</p></div></main>}><AdminPanel fallbackContent={baseContent} initialView={initialView} /></Suspense>;
  }

  if (routePath.startsWith('/postitus/')) {
    const slug = decodeURIComponent(routePath.slice('/postitus/'.length));
    return <PostDetail slug={slug} lang={lang} onLanguageChange={handleLanguageChange} siteConfig={content.siteConfig} />;
  }

  if (design === 'poster') {
    return <PosterDesign content={content} lang={lang} onLanguageChange={handleLanguageChange} />;
  }

  if (design === 'classic' || design === 'tavaline' || design === 'praegune') {
    return <MainDesign content={content} lang={lang} onLanguageChange={handleLanguageChange} />;
  }

  return <HomePage content={content} galleryImages={galleryImages} lang={lang} onLanguageChange={handleLanguageChange} posts={posts} />;
}

export default App;
