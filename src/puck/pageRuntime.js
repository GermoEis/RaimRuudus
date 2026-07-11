const baseAnchors = {
  HeroSection: 'map-start',
  AboutSection: 'map-about',
  RouteSection: 'map-route',
  MenuSection: 'map-bar',
  EventsSection: 'map-events',
  LatestPostsSection: 'map-posts',
  GallerySection: 'map-gallery',
  PracticalSection: 'map-practical',
  LostFoundSection: 'map-lost-found',
  ContactSection: 'map-contact',
  TextSection: 'map-text',
  ImageTextSection: 'map-image-text',
  FacebookPostSection: 'map-facebook',
};

const navLabels = {
  et: {
    AboutSection: 'Meist', RouteSection: 'Kuidas tulla', MenuSection: 'Baar', EventsSection: 'Üritused', LatestPostsSection: 'Postitused', GallerySection: 'Galerii', PracticalSection: 'Hea teada', LostFoundSection: 'Kaotatud/leitud asjad', ContactSection: 'Kontakt', TextSection: 'Info', ImageTextSection: 'Info', FacebookPostSection: 'Facebook',
  },
  en: {
    AboutSection: 'About', RouteSection: 'Getting here', MenuSection: 'Bar', EventsSection: 'Events', LatestPostsSection: 'Updates', GallerySection: 'Gallery', PracticalSection: 'Good to know', LostFoundSection: 'Lost/found items', ContactSection: 'Contact', TextSection: 'Info', ImageTextSection: 'Info', FacebookPostSection: 'Facebook',
  },
};

function localValue(props, lang, key) {
  return props?.[`${key}${lang === 'en' ? 'En' : 'Et'}`] || props?.[`${key}Et`] || '';
}

export function buildPageRuntime(data, content, galleryImages, posts, lang = 'et') {
  const counts = {};
  const anchorById = {};
  const items = Array.isArray(data?.content) ? data.content : [];

  items.forEach((item) => {
    const base = baseAnchors[item.type];
    if (!base || !item.props?.id) return;
    counts[base] = (counts[base] || 0) + 1;
    anchorById[item.props.id] = counts[base] === 1 ? base : `${base}-${counts[base]}`;
  });

  const navItems = items.flatMap((item) => {
    if (!item.props?.id || item.type === 'HeroSection' || item.type === 'SpacerSection') return [];
    if (item.type === 'LatestPostsSection' && !posts.length) return [];
    if (item.type === 'GallerySection' && !galleryImages.length) return [];
    const label = localValue(item.props, lang, 'navLabel')
      || navLabels[lang]?.[item.type]
      || navLabels.et[item.type]
      || localValue(item.props, lang, 'label')
      || localValue(item.props, lang, 'title')
      || '';
    return label && anchorById[item.props.id]
      ? [{ id: item.props.id, anchor: anchorById[item.props.id], label }]
      : [];
  });

  const firstAnchor = (type, fallback) => {
    const item = items.find((entry) => entry.type === type);
    return item?.props?.id && anchorById[item.props.id] ? `#${anchorById[item.props.id]}` : fallback;
  };
  const copySource = content.islandCopy || {};
  const copy = copySource[lang] || copySource.et || {};

  return {
    anchorById,
    contactHref: firstAnchor('ContactSection', '#map-start'),
    copy,
    faqItems: content.faqItems || [],
    galleryImages,
    lang,
    menuHref: firstAnchor('MenuSection', '#map-start'),
    navItems,
    posts,
    routeHref: firstAnchor('RouteSection', '#map-start'),
    siteConfig: content.siteConfig,
  };
}
