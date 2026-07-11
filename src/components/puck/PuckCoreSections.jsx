import ContactForm from '../ContactForm.jsx';
import Footer from '../Footer.jsx';
import MenuPreview from '../MenuPreview.jsx';
import PageSidebar from './PageSidebar.jsx';
import { getMenuAssets } from '../../data/menu.js';
import heroFish from '../../assets/raim-ruudus-hero-fish.png';

function localized(props, lang, key, fallback = '') {
  return props[`${key}${lang === 'en' ? 'En' : 'Et'}`]
    || props[`${key}Et`]
    || fallback;
}

function metadataFrom(puck) {
  return puck?.metadata || {};
}

function sectionAnchor(props, fallback) {
  const metadata = metadataFrom(props.puck);
  return metadata.anchorById?.[props.id]
    || fallback;
}

function formatPhone(phone = '') {
  const normalized = String(phone).replace(/\s+/g, '');
  if (normalized.startsWith('+372')) {
    const local = normalized.slice(4);
    if (local.length === 7) return `+372 ${local.slice(0, 3)} ${local.slice(3)}`;
    if (local.length === 8) return `+372 ${local.slice(0, 4)} ${local.slice(4)}`;
  }
  return phone;
}

function safeHref(value, fallback = '#') {
  const href = String(value || '').trim();
  if (!href) return fallback;
  if (href.startsWith('#') || href.startsWith('/') || href.startsWith('./') || href.startsWith('../')) return href;
  try {
    const url = new URL(href);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? href : fallback;
  } catch {
    return fallback;
  }
}

function safeFontSize(value, fallback = 14) {
  const size = Number(value);
  return Number.isFinite(size) ? Math.min(24, Math.max(12, size)) : fallback;
}

export function PuckPageRoot({ children, puck }) {
  const metadata = metadataFrom(puck);
  const pageContent = (
    <div className="map-content puck-page-content">
      {children}
      <Footer
        siteConfig={metadata.siteConfig}
        contactHref={metadata.contactHref || '#map-contact'}
        lang={metadata.lang || 'et'}
      />
    </div>
  );
  if (puck?.isEditing) {
    return (
      <div className="map-design puck-home-page puck-editor-rendered-page">
        <PageSidebar lang={metadata.lang || 'et'} onLanguageChange={metadata.onLanguageChange} runtime={metadata} />
        {pageContent}
      </div>
    );
  }
  return pageContent;
}

export function PuckHeroSection(props) {
  const { puck, image, alignment = 'left', variant = 'paper' } = props;
  const metadata = metadataFrom(puck);
  const lang = metadata.lang || 'et';
  const imageUrl = image?.publicUrl || heroFish;
  return (
    <section
      className={`map-hero puck-hero is-${alignment} is-${variant}`}
      id={sectionAnchor(props, 'map-start')}
      ref={puck?.dragRef}
    >
      <img className="map-fish" src={imageUrl} alt={image?.altText || ''} />
      <div>
        <span>{localized(props, lang, 'eyebrow')}</span>
        <h1>{localized(props, lang, 'title', 'Räim Ruudus')}</h1>
        <p>{localized(props, lang, 'text')}</p>
        <div className="map-hero-actions">
          <a className="button button-primary" href={safeHref(props.primaryLink, metadata.menuHref || '#map-bar')}>{localized(props, lang, 'primaryLabel')}</a>
          <a className="button button-secondary" href={safeHref(props.secondaryLink, metadata.routeHref || '#map-route')}>{localized(props, lang, 'secondaryLabel')}</a>
        </div>
      </div>
    </section>
  );
}

export function PuckAboutSection(props) {
  const lang = metadataFrom(props.puck).lang || 'et';
  return (
    <section className="map-about" id={sectionAnchor(props, 'map-about')} ref={props.puck?.dragRef}>
      <span>{localized(props, lang, 'label')}</span>
      <h2>{localized(props, lang, 'title')}</h2>
      <p>{localized(props, lang, 'text')}</p>
    </section>
  );
}

export function PuckRouteSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  const siteConfig = metadata.siteConfig || {};
  const copy = metadata.copy || {};
  const links = (siteConfig.travel?.links || []).map((link) => ({
    ...link,
    url: lang === 'en' && link.enUrl ? link.enUrl : link.url,
  }));
  return (
    <section className="map-route" id={sectionAnchor(props, 'map-route')} ref={props.puck?.dragRef}>
      <article>
        <h2>{localized(props, lang, 'transportTitle')}</h2>
        <p>{siteConfig.travel?.text}</p>
        <div className="map-route-links" role="group" aria-label={copy.routeLinkAria}>
          {links.map((link) => <a href={link.url} target="_blank" rel="noreferrer" key={link.url}>{link.label}</a>)}
        </div>
      </article>
      <article>
        <h2>{localized(props, lang, 'openingTitle')}</h2>
        <p className="puck-opening-text" style={{ fontSize: `${safeFontSize(props.openingTextSizePx)}px` }}>{localized(props, lang, 'openingText')}</p>
        <div className="map-route-phones">
          {(copy.route2Phones || [siteConfig.phone, siteConfig.altPhone]).filter(Boolean).map((phone) => <span key={phone}>{formatPhone(phone)}</span>)}
        </div>
      </article>
      <article>
        <h2>{localized(props, lang, 'exhibitionTitle')}</h2>
        <p>{localized(props, lang, 'exhibitionText')}</p>
        <a href={metadata.contactHref || '#map-contact'}>{copy.visitLink || (lang === 'en' ? 'Ask about visiting' : 'Küsi külastuse kohta')}</a>
      </article>
    </section>
  );
}

export function PuckMenuSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  return (
    <section className="map-bar" id={sectionAnchor(props, 'map-bar')} ref={props.puck?.dragRef}>
      <div className="map-heading">
        <span>{localized(props, lang, 'label')}</span>
        <h2>{localized(props, lang, 'title')}</h2>
      </div>
      <MenuPreview assets={getMenuAssets(lang)} lang={lang} />
    </section>
  );
}

export function PuckEventsSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  const copy = metadata.copy || {};
  return (
    <section className="map-events" id={sectionAnchor(props, 'map-events')} ref={props.puck?.dragRef}>
      <div className="map-heading">
        <span>{localized(props, lang, 'label')}</span>
        <h2>{localized(props, lang, 'title')}</h2>
      </div>
      <div className="map-event-board"><div>
        <article>
          <time>{copy.eventTime1}</time>
          <div className="map-event-content">
            <span>{localized(props, lang, 'firstTag')}</span>
            <h3>{localized(props, lang, 'firstTitle')}</h3>
            <p>{localized(props, lang, 'firstText')}</p>
            <a href={metadata.contactHref || '#map-contact'}>{copy.quote}</a>
          </div>
        </article>
        <article>
          <time>{copy.eventTime2}</time>
          <div className="map-event-content">
            <span>{localized(props, lang, 'secondTag')}</span>
            <h3>{localized(props, lang, 'secondTitle')}</h3>
            <p>{localized(props, lang, 'secondText')}</p>
            <a href={metadata.contactHref || '#map-contact'}>{copy.contactCta}</a>
          </div>
        </article>
      </div></div>
    </section>
  );
}

export function PuckPracticalSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  const title = localized(props, lang, 'title');
  return (
    <section className="map-practical" id={sectionAnchor(props, 'map-practical')} ref={props.puck?.dragRef}>
      {title ? <div className="map-heading"><h2>{title}</h2></div> : null}
      <div className={`puck-faq-grid is-${props.layout || 'two'}`}>
        {(metadata.faqItems || []).map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
      </div>
    </section>
  );
}

export function PuckLostFoundSection(props) {
  const lang = metadataFrom(props.puck).lang || 'et';
  return (
    <section className="map-lost-found" id={sectionAnchor(props, 'map-lost-found')} ref={props.puck?.dragRef}>
      <span>{localized(props, lang, 'label')}</span>
      <h2>{localized(props, lang, 'title')}</h2>
      <p>{localized(props, lang, 'text')}</p>
    </section>
  );
}

export function PuckContactSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  const copy = metadata.copy || {};
  const siteConfig = metadata.siteConfig || {};
  return (
    <section className="map-contact" id={sectionAnchor(props, 'map-contact')} ref={props.puck?.dragRef}>
      <div className="map-heading"><span>{localized(props, lang, 'label')}</span><h2>{localized(props, lang, 'title')}</h2></div>
      <div className="map-contact-layout">
        <ContactForm lang={lang} />
        <aside className="map-contact-panel" aria-label={copy.contactPanelAria}>
          <div><span>{copy.location}</span><strong>{copy.locationValue}</strong><p>{copy.locationText}</p></div>
          <div className="map-contact-details"><span>{copy.contact}</span><a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a><a href={`tel:${siteConfig.phone}`}>{formatPhone(siteConfig.phone)}</a><a href={`tel:${siteConfig.altPhone}`}>{formatPhone(siteConfig.altPhone)}</a></div>
          <div><span>{copy.goodToKnow}</span><p>{copy.goodToKnowText}</p></div>
        </aside>
      </div>
    </section>
  );
}

export function PuckTextSection(props) {
  const lang = metadataFrom(props.puck).lang || 'et';
  return (
    <section className={`puck-text-section is-${props.variant || 'paper'}`} id={sectionAnchor(props, `map-text-${props.id}`)} ref={props.puck?.dragRef}>
      <span>{localized(props, lang, 'label')}</span>
      <h2>{localized(props, lang, 'title')}</h2>
      <p>{localized(props, lang, 'text')}</p>
    </section>
  );
}

export function PuckImageTextSection(props) {
  const lang = metadataFrom(props.puck).lang || 'et';
  return (
    <section className={`puck-image-text is-${props.imagePosition || 'left'}`} id={sectionAnchor(props, `map-image-text-${props.id}`)} ref={props.puck?.dragRef}>
      {props.image?.publicUrl ? <img src={props.image.publicUrl} alt={props.image.altText || ''} loading="lazy" /> : <div className="puck-image-placeholder" aria-hidden="true" />}
      <div><span>{localized(props, lang, 'label')}</span><h2>{localized(props, lang, 'title')}</h2><p>{localized(props, lang, 'text')}</p>{localized(props, lang, 'buttonLabel') && props.buttonLink ? <a className="button button-primary" href={safeHref(props.buttonLink)}>{localized(props, lang, 'buttonLabel')}</a> : null}</div>
    </section>
  );
}

export function PuckSpacerSection({ size = 'medium', puck }) {
  return <div className={`puck-spacer is-${size}`} aria-hidden="true" ref={puck?.dragRef} />;
}
