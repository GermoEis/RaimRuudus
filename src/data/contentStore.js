import { drinkCategories } from './drinks.js';
import { upcomingEvents } from './events.js';
import { faqItems } from './faq.js';
import { galleryItems } from './gallery.js';
import { islandCopy } from './islandCopy.js';
import { siteConfig } from './siteConfig.js';
import { fetchSiteContent } from './supabaseClient.js';

export const contentStorageKey = 'raimRuudusEditableContent';

export const defaultNavigationSections = [
  {
    id: 'about',
    type: 'about',
    anchor: 'map-about',
    visible: true,
    label: { et: 'Meist', en: 'About' },
  },
  {
    id: 'route',
    type: 'route',
    anchor: 'map-route',
    visible: true,
    label: { et: 'Kuidas tulla', en: 'Getting here' },
  },
  {
    id: 'bar',
    type: 'bar',
    anchor: 'map-bar',
    visible: true,
    label: { et: 'Baar', en: 'Bar' },
  },
  {
    id: 'events',
    type: 'events',
    anchor: 'map-events',
    visible: true,
    label: { et: 'Üritused', en: 'Events' },
  },
  {
    id: 'lost-found',
    type: 'lost-found',
    anchor: 'map-lost-found',
    visible: true,
    label: { et: 'Kaotatud/leitud asjad', en: 'Lost/found items' },
  },
  {
    id: 'contact',
    type: 'contact',
    anchor: 'map-contact',
    visible: true,
    label: { et: 'Kontakt', en: 'Contact' },
  },
];

export const defaultContent = {
  siteConfig,
  upcomingEvents,
  drinkCategories,
  faqItems,
  galleryItems,
  islandCopy,
  navSections: defaultNavigationSections,
};

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function containsCorruptedText(value) {
  if (typeof value === 'string') {
    return /R\?|men\?\?|s\?nd|n\?itus|v\?ike|\?\?res|protot\?\?p/.test(value);
  }

  if (Array.isArray(value)) {
    return value.some(containsCorruptedText);
  }

  if (value && typeof value === 'object') {
    return Object.values(value).some(containsCorruptedText);
  }

  return false;
}

export function mergeContent(savedContent = {}) {
  const savedHasNavigation = Array.isArray(savedContent.navSections);

  return {
    ...defaultContent,
    ...savedContent,
    siteConfig: {
      ...defaultContent.siteConfig,
      ...(savedContent.siteConfig || {}),
      openingInfo: {
        ...defaultContent.siteConfig.openingInfo,
        ...(savedContent.siteConfig?.openingInfo || {}),
      },
      travel: {
        ...defaultContent.siteConfig.travel,
        ...(savedContent.siteConfig?.travel || {}),
        links: savedContent.siteConfig?.travel?.links || defaultContent.siteConfig.travel.links,
      },
      forms: {
        ...defaultContent.siteConfig.forms,
        ...(savedContent.siteConfig?.forms || {}),
      },
      analytics: {
        ...defaultContent.siteConfig.analytics,
        ...(savedContent.siteConfig?.analytics || {}),
      },
      social: {
        ...defaultContent.siteConfig.social,
        ...(savedContent.siteConfig?.social || {}),
      },
    },
    islandCopy: {
      ...defaultContent.islandCopy,
      ...(savedContent.islandCopy || {}),
      et: {
        ...defaultContent.islandCopy.et,
        ...(savedContent.islandCopy?.et || {}),
      },
      en: {
        ...defaultContent.islandCopy.en,
        ...(savedContent.islandCopy?.en || {}),
      },
    },
    navSections: savedHasNavigation ? normalizeNavigationSections(savedContent.navSections) : defaultNavigationSections,
  };
}

export function getLocalizedField(value, lang = 'et', fallback = '') {
  if (typeof value === 'string') return value || fallback;
  if (!value || typeof value !== 'object') return fallback;
  return value[lang] || value.et || value.en || fallback;
}

function normalizeLocalizedField(value, fallback = {}) {
  if (typeof value === 'string') {
    return { et: value, en: fallback.en || value };
  }

  return {
    et: value?.et ?? fallback.et ?? '',
    en: value?.en ?? fallback.en ?? value?.et ?? fallback.et ?? '',
  };
}

function normalizeNavigationSections(sections = []) {
  const defaultsById = new Map(defaultNavigationSections.map((section) => [section.id, section]));
  const normalizedSections = sections
    .filter((section) => section && typeof section === 'object')
    .filter((section) => section.id !== 'exhibition' && section.type !== 'exhibition');
  const hasEvents = normalizedSections.some((section) => section?.id === 'events' || section?.type === 'events');
  const requiredIds = [
    ...(!hasEvents ? ['events'] : []),
  ];
  const sectionsWithRequiredDefaults = [...normalizedSections];

  requiredIds.forEach((sectionId) => {
    const defaultSection = defaultsById.get(sectionId);
    if (!defaultSection) return;

    const defaultIndex = defaultNavigationSections.findIndex((section) => section.id === sectionId);
    const nextKnownIndex = sectionsWithRequiredDefaults.findIndex((section) => {
      const candidateIndex = defaultNavigationSections.findIndex((defaultItem) => defaultItem.id === section.id);
      return candidateIndex > defaultIndex;
    });

    if (nextKnownIndex === -1) {
      sectionsWithRequiredDefaults.push(defaultSection);
    } else {
      sectionsWithRequiredDefaults.splice(nextKnownIndex, 0, defaultSection);
    }
  });

  return sectionsWithRequiredDefaults
    .map((section, index) => {
      const fallback = defaultsById.get(section.id) || {};
      const id = section.id || `custom-${index + 1}`;
      const type = section.type || fallback.type || 'custom';
      const anchor = section.anchor || fallback.anchor || `map-custom-${id.replace(/[^a-z0-9-]/gi, '-').toLowerCase()}`;

      return {
        ...fallback,
        ...section,
        id,
        type,
        anchor,
        visible: section.visible !== false,
        label: normalizeLocalizedField(section.label, fallback.label),
        title: normalizeLocalizedField(section.title, section.label || fallback.label),
        text: normalizeLocalizedField(section.text, {}),
      };
    });
}

export function loadEditableContent() {
  if (!canUseStorage()) return defaultContent;

  try {
    const saved = window.localStorage.getItem(contentStorageKey);
    if (!saved) return defaultContent;

    const parsed = JSON.parse(saved);
    if (containsCorruptedText(parsed)) {
      window.localStorage.removeItem(contentStorageKey);
      return defaultContent;
    }

    return mergeContent(parsed);
  } catch {
    return defaultContent;
  }
}

export function saveEditableContent(content) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(contentStorageKey, JSON.stringify(content));
}

export function clearEditableContent() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(contentStorageKey);
}

export async function loadRemoteContent() {
  const row = await fetchSiteContent();
  if (!row?.content || containsCorruptedText(row.content)) return defaultContent;
  return mergeContent(row.content);
}
