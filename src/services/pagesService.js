import { supabaseRequest } from '../data/supabaseClient.js';

export const supportedPuckComponents = new Set([
  'HeroSection',
  'AboutSection',
  'RouteSection',
  'MenuSection',
  'EventsSection',
  'LatestPostsSection',
  'GallerySection',
  'PracticalSection',
  'LostFoundSection',
  'ContactSection',
  'TextSection',
  'ImageTextSection',
  'FacebookPostSection',
  'SpacerSection',
]);

export function validatePuckData(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.content)) return null;
  const content = data.content.filter((item) => (
    item
    && typeof item === 'object'
    && supportedPuckComponents.has(item.type)
    && item.props
    && typeof item.props === 'object'
    && typeof item.props.id === 'string'
  ));

  if (data.content.length > 0 && content.length === 0) return null;

  return {
    root: data.root && typeof data.root === 'object' ? data.root : { props: {} },
    content,
    zones: data.zones && typeof data.zones === 'object' ? data.zones : {},
  };
}

export async function fetchPublishedPage(slug = 'home') {
  const rows = await supabaseRequest(`/rest/v1/pages?slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&select=slug,title,published_data,published_at&limit=1`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const row = rows?.[0] || null;
  if (!row) return null;
  const publishedData = validatePuckData(row.published_data);
  return publishedData ? { ...row, published_data: publishedData } : null;
}

export async function fetchAdminPage(slug = 'home', accessToken) {
  const rows = await supabaseRequest(`/rest/v1/pages?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`, {
    method: 'GET',
    accessToken,
    headers: { Accept: 'application/json' },
  });
  return rows?.[0] || null;
}

async function upsertPage(payload, accessToken) {
  const rows = await supabaseRequest('/rest/v1/pages?on_conflict=slug', {
    method: 'POST',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(payload),
  });
  return rows?.[0] || null;
}

export async function savePageDraft(data, accessToken, slug = 'home') {
  const validated = validatePuckData(data);
  if (!validated) throw new Error('Lehe mustandi andmed ei ole korrektsed.');
  return upsertPage({ slug, title: 'Avaleht', draft_data: validated }, accessToken);
}

export async function publishPage(data, accessToken, slug = 'home') {
  const validated = validatePuckData(data);
  if (!validated) throw new Error('Lehe avaldamise andmed ei ole korrektsed.');
  const now = new Date().toISOString();
  return upsertPage({
    slug,
    title: 'Avaleht',
    draft_data: validated,
    published_data: validated,
    is_published: true,
    published_at: now,
  }, accessToken);
}

export async function restorePublishedDraft(publishedData, accessToken, slug = 'home') {
  const validated = validatePuckData(publishedData);
  if (!validated) throw new Error('Avaldatud versiooni ei ole võimalik taastada.');
  return upsertPage({ slug, title: 'Avaleht', draft_data: validated }, accessToken);
}
