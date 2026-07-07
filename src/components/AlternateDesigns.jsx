import ContactForm from './ContactForm.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import Footer from './Footer.jsx';
import MenuPreview from './MenuPreview.jsx';
import { drinkCategories } from '../data/drinks.js';
import { faqItems } from '../data/faq.js';
import { siteConfig } from '../data/siteConfig.js';
import logo from '../assets/raim-ruudus-logo-transparent.png';
import heroFish from '../assets/raim-ruudus-hero-fish.png';
import { defaultContent, getLocalizedField } from '../data/contentStore.js';
import { getMenuAssets, menuAssets } from '../data/menu.js';
import { islandCopy } from '../data/islandCopy.js';

const homeHref = import.meta.env.BASE_URL || '/';

function formatPhone(phone = '') {
  const normalized = String(phone).replace(/\s+/g, '');

  if (normalized.startsWith('+372')) {
    const local = normalized.slice(4);

    if (local.length === 7) return `+372 ${local.slice(0, 3)} ${local.slice(3)}`;
    if (local.length === 8) return `+372 ${local.slice(0, 4)} ${local.slice(4)}`;
  }

  return phone;
}

function LogoBlock({ className = '' }) {
  return (
    <a className={`alt-logo ${className}`} href={homeHref} aria-label="Räim Ruudus avaleht">
      <img src={logo} alt="Räim Ruudus" />
    </a>
  );
}

function EditableText({ as: Tag = 'span', value, editable = false, multiline = false, onChange, className = '' }) {
  if (!editable) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      className={`${className} admin-inline-editable`.trim()}
      data-editable-text="true"
      onDoubleClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onChange?.(value || '', { openEditor: true, multiline });
      }}
      tabIndex={0}
      title="Topeltklõps muutmiseks"
    >
      {value}
    </Tag>
  );
}

export function PosterDesign({ content = defaultContent, lang = 'et' }) {
  const { siteConfig, drinkCategories } = content;

  return (
    <div className="poster-design">
      <header className="poster-hero" id="top">
        <div className="poster-brand">
          <LogoBlock />
          <p>Naissaar · baar · näitus · üritused</p>
        </div>
        <div className="poster-title">
          <span>Väike baar suure mere ääres</span>
          <h1>Väike baar suure mere ääres.</h1>
        </div>
        <aside className="poster-info-card">
          <strong>{siteConfig.openingInfo.title}</strong>
          <p>{siteConfig.openingInfo.exhibition}</p>
          <a href="#poster-contact">Võta ühendust</a>
        </aside>
      </header>

      <main>
        <section className="poster-intro">
          <p>
            Räim Ruudus on rahulik saarepeatus külma joogi, meretuule ja lihtsa olemise
            jaoks. Siia sobivad saarekülalised, pered, sõbrad ja neljajalgsed kaaslased.
          </p>
          <div className="poster-actions">
            <a href="#poster-events">Korralda üritus</a>
            <a href={menuAssets.pdf} target="_blank" rel="noreferrer">
              Ava menüü
            </a>
            <a href={siteConfig.travel.url} target="_blank" rel="noreferrer">
              Laeva info
            </a>
          </div>
        </section>

        <section className="poster-menu" id="poster-menu">
          <div className="poster-section-title">
            <span>Baar</span>
            <h2>Joogitahvel</h2>
          </div>
          <div className="poster-menu-list">
            {drinkCategories.map((category) => (
              <article key={category.title}>
                <div>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                </div>
                <strong>{category.price}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="poster-exhibition">
          <div>
            <span>Meri tõi</span>
            <h2>Leitud esemed ja nende lood.</h2>
            <p>
              Väike näitus mere poolt Naissaarele kantud esemetest. Pilet 2 €, külastus
              baari lahtioleku aegadel või kokkuleppel.
            </p>
          </div>
          <div className="poster-object-grid">
            <span>Klaas</span>
            <span>Köis</span>
            <span>Puit</span>
          </div>
        </section>

        <section className="poster-events" id="poster-events">
          <div className="poster-section-title">
            <span>Üritused</span>
            <h2>Korralda oma sündmus Naissaarel</h2>
          </div>
          <div className="poster-timeline">
            <article>
              <time>Sinu kuupäev</time>
              <div>
                <h3>Sünnipäev, suvepäev või oma pidu</h3>
                <p>
                  Kirjuta meile, räägi oma plaanist ja leiame koos sobiva lahenduse
                  Naissaare rahulikus saareõhkkonnas.
                </p>
              </div>
              <a href="#poster-contact">Küsi pakkumist</a>
            </article>
            <article>
              <time>Võimalused</time>
              <div>
                <h3>Baar, grill ja näitus</h3>
                <p>
                  Meie juures saab pidada väiksemaid eraüritusi, grilliõhtuid,
                  sõprade kokkutulekuid ja firma suvepäevi.
                </p>
              </div>
              <a href="#poster-contact">Võta ühendust</a>
            </article>
          </div>
        </section>

        <section className="poster-forms" id="poster-contact">
          <div>
            <h2>Kirjuta meile</h2>
            <p>
              Küsi lahtioleku, külastuse või eraürituse korraldamise kohta.
              Vastame esimesel võimalusel.
            </p>
          </div>
          <ContactForm lang={lang} />
        </section>
      </main>
    </div>
  );
}

export function IslandMapDesign({ content = defaultContent, lang = 'et', onLanguageChange, onTextEdit }) {
  const { siteConfig, faqItems } = content;
  const copySource = content.islandCopy || islandCopy;
  const copy = copySource[lang] || copySource.et || islandCopy.et;
  const activeMenuAssets = getMenuAssets(lang);
  const navSections = Array.isArray(content.navSections)
    ? content.navSections
    : defaultContent.navSections;
  const visibleSections = navSections.filter((section) => section.visible !== false);
  const contentSections = visibleSections.filter((section) => !['contact', 'lost-found'].includes(section.type));
  const lostFoundSection = visibleSections.find((section) => section.type === 'lost-found');
  const contactSection = visibleSections.find((section) => section.type === 'contact');
  const contactHref = contactSection?.anchor ? `#${contactSection.anchor}` : '#map-start';
  const transportLinks = (siteConfig.travel.links?.length
    ? siteConfig.travel.links
    : [{ label: copy.routeLink, url: siteConfig.travel.url, ariaLabel: copy.routeLinkAria }]
  ).map((link) => ({
    ...link,
    url: lang === 'en' && link.enUrl ? link.enUrl : link.url,
  }));
  const sectionHref = (type, fallback) => {
    const section = visibleSections.find((item) => item.type === type);
    return section?.anchor ? `#${section.anchor}` : fallback;
  };
  const menuHref = sectionHref('bar', '#map-start');
  const routeHref = sectionHref('route', '#map-start');
  const canEditText = typeof onTextEdit === 'function';
  const editPath = (path) => (value, options) => onTextEdit?.(path, value, options);
  const Editable = ({ as, path, value, multiline = false, className = '' }) => (
    <EditableText
      as={as}
      className={className}
      editable={canEditText}
      multiline={multiline}
      onChange={editPath(path)}
      value={value}
    />
  );

  function renderMapSection(section) {
    const anchor = section.anchor || `map-custom-${section.id}`;
    const navIndex = navSections.findIndex((item) => item.id === section.id);

    if (section.type === 'about') {
      return (
        <section className="map-about" id={anchor} key={section.id}>
          <Editable as="span" path={['islandCopy', lang, 'label']} value={copy.label} />
          <Editable as="h2" path={['islandCopy', lang, 'aboutTitle']} value={copy.aboutTitle} />
          <Editable as="p" path={['islandCopy', lang, 'aboutText']} value={copy.aboutText} multiline />
        </section>
      );
    }

    if (section.type === 'route') {
      return (
        <section className="map-route" id={anchor} key={section.id}>
          <article>
            <Editable as="h2" path={['islandCopy', lang, 'route1']} value={copy.route1} />
            <Editable as="p" path={['siteConfig', 'travel', 'text']} value={siteConfig.travel.text} multiline />
            <div className="map-route-links" role="group" aria-label={copy.routeLinkAria}>
              {transportLinks.map((link) => (
                <a href={link.url} target="_blank" rel="noreferrer" aria-label={link.ariaLabel || link.label} key={link.url}>
                  {link.label}
                </a>
              ))}
            </div>
          </article>
          <article>
            <Editable as="h2" path={['islandCopy', lang, 'route2']} value={copy.route2} />
            <Editable as="p" path={['islandCopy', lang, 'route2Text']} value={copy.route2Text} multiline />
            <div className="map-route-phones" aria-label={copy.route2PhonesAria}>
              {copy.route2Phones.map((phone) => (
                <span key={phone}>{phone}</span>
              ))}
            </div>
          </article>
          <article>
            <Editable as="h2" path={['islandCopy', lang, 'route3']} value={copy.route3} />
            <Editable as="p" path={['islandCopy', lang, 'route3Text']} value={copy.route3Text} multiline />
            <a href={contactHref}>{copy.visitLink}</a>
          </article>
        </section>
      );
    }

    if (section.type === 'bar') {
      return (
        <section className="map-bar" id={anchor} key={section.id}>
          <div className="map-heading">
            <Editable as="span" path={['islandCopy', lang, 'barLabel']} value={copy.barLabel} />
            <Editable as="h2" path={['islandCopy', lang, 'menuTitle']} value={copy.menuTitle} />
          </div>
          <MenuPreview assets={activeMenuAssets} lang={lang} />
        </section>
      );
    }

    if (section.type === 'events') {
      return (
        <section className="map-events" id={anchor} key={section.id}>
          <div className="map-heading">
            <Editable as="span" path={['islandCopy', lang, 'eventsLabel']} value={copy.eventsLabel} />
            <Editable as="h2" path={['islandCopy', lang, 'eventsTitle']} value={copy.eventsTitle} />
          </div>
          <div className="map-event-board">
            <div>
              <article>
                <time>{copy.eventTime1}</time>
                <div className="map-event-content">
                  <Editable as="span" path={['islandCopy', lang, 'eventTag1']} value={copy.eventTag1} />
                  <Editable as="h3" path={['islandCopy', lang, 'eventTitle1']} value={copy.eventTitle1} />
                  <Editable as="p" path={['islandCopy', lang, 'eventText1']} value={copy.eventText1} multiline />
                  <a href={contactHref}>{copy.quote}</a>
                </div>
              </article>
              <article>
                <time>{copy.eventTime2}</time>
                <div className="map-event-content">
                  <Editable as="span" path={['islandCopy', lang, 'eventTag2']} value={copy.eventTag2} />
                  <Editable as="h3" path={['islandCopy', lang, 'eventTitle2']} value={copy.eventTitle2} />
                  <Editable as="p" path={['islandCopy', lang, 'eventText2']} value={copy.eventText2} multiline />
                  <a href={contactHref}>{copy.contactCta}</a>
                </div>
              </article>
            </div>
          </div>
        </section>
      );
    }

    if (section.type === 'lost-found') {
      return (
        <section className="map-lost-found" id={anchor} key={section.id}>
          <Editable as="span" path={['islandCopy', lang, 'lostFoundLabel']} value={copy.lostFoundLabel} />
          <Editable as="h2" path={['islandCopy', lang, 'lostFoundTitle']} value={copy.lostFoundTitle} />
          <Editable as="p" path={['islandCopy', lang, 'lostFoundText']} value={copy.lostFoundText} multiline />
        </section>
      );
    }

    if (section.type === 'contact') {
      return (
        <section className="map-contact" id={anchor} key={section.id}>
          <div className="map-heading">
            <Editable as="span" path={['islandCopy', lang, 'contactLabel']} value={copy.contactLabel} />
            <Editable as="h2" path={['islandCopy', lang, 'contactTitle']} value={copy.contactTitle} />
          </div>
          <div className="map-contact-layout">
            <ContactForm lang={lang} />
            <aside className="map-contact-panel" aria-label={copy.contactPanelAria}>
              <div>
                <span>{copy.location}</span>
                <strong>{copy.locationValue}</strong>
                <p>{copy.locationText}</p>
              </div>
              <div className="map-contact-details">
                <span>{copy.contact}</span>

                <a href={`mailto:${siteConfig.contactEmail}`}>
                  {siteConfig.contactEmail}
                </a>

                <a href={`tel:${siteConfig.phone}`}>
                  {formatPhone(siteConfig.phone)}
                </a>

                <a href={`tel:${siteConfig.altPhone}`}>
                  {formatPhone(siteConfig.altPhone)}
                </a>
              </div>
              <div>
                <span>{copy.goodToKnow}</span>
                <p>{copy.goodToKnowText}</p>
              </div>
            </aside>
          </div>
        </section>
      );
    }

    return (
      <section className="map-custom-section" id={anchor} key={section.id}>
        <Editable
          as="span"
          path={['navSections', navIndex, 'label', lang]}
          value={getLocalizedField(section.label, lang, 'Info')}
        />
        <Editable
          as="h2"
          path={['navSections', navIndex, 'title', lang]}
          value={getLocalizedField(section.title, lang, getLocalizedField(section.label, lang, 'Uus kategooria'))}
        />
        <Editable
          as="p"
          path={['navSections', navIndex, 'text', lang]}
          value={getLocalizedField(section.text, lang, '')}
          multiline
        />
      </section>
    );
  }

  return (
    <div className="map-design">
      <aside className="map-sidebar">
        <LogoBlock />
        <Editable as="p" path={['islandCopy', lang, 'sidebarText']} value={copy.sidebarText} />
        <LanguageToggle lang={lang} onLanguageChange={onLanguageChange} className="language-toggle-sidebar" />
        <nav aria-label={copy.navAria}>
          {visibleSections.map((section) => (
            <a
              href={`#${section.anchor}`}
              key={section.id}
              onClick={canEditText ? (event) => event.preventDefault() : undefined}
            >
              <EditableText
                as="span"
                editable={canEditText}
                onChange={editPath(['navSections', navSections.findIndex((item) => item.id === section.id), 'label', lang])}
                value={getLocalizedField(section.label, lang, section.id)}
              />
            </a>
          ))}
        </nav>
      </aside>

      <main className="map-content">
        <section className="map-hero" id="map-start">
          <img className="map-fish" src={heroFish} alt="" />
          <div>
            <Editable as="span" path={['islandCopy', lang, 'label']} value={copy.label} />
            <Editable as="h1" path={['islandCopy', lang, 'h1']} value={copy.h1} />
            <Editable as="p" path={['islandCopy', lang, 'lead']} value={copy.lead} multiline />
            <div className="map-hero-actions" aria-label={copy.actionsAria}>
              <a className="button button-primary" href={menuHref}>{copy.menuCta}</a>
              <a className="button button-secondary" href={routeHref}>{copy.travelCta}</a>
            </div>
          </div>
        </section>

        {contentSections.map((section) => renderMapSection(section))}

        <section className="map-practical" aria-label={copy.practicalAria}>
          {faqItems.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>

        {lostFoundSection ? renderMapSection(lostFoundSection) : null}
        {contactSection ? renderMapSection(contactSection) : null}
        <Footer siteConfig={siteConfig} contactHref={contactHref} lang={lang} />
      </main>
    </div>
  );
}
