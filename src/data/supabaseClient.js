const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

export const supabaseConfig = {
  url: supabaseUrl,
  key: supabaseKey,
  enabled: Boolean(supabaseUrl && supabaseKey),
};

export const sessionStorageKey = 'raimRuudusSupabaseSession';

function getRedirectUrl() {
  if (typeof window === 'undefined') return undefined;
  const url = new URL(window.location.origin);
  const basePath = window.location.pathname.startsWith('/RaimRuudus/') ? '/RaimRuudus/' : '/';
  url.pathname = basePath;
  url.searchParams.set('route', '/admin');
  return url.toString();
}

function parseError(payload, fallback) {
  if (payload?.msg) return payload.msg;
  if (payload?.message) return payload.message;
  if (payload?.error_description) return payload.error_description;
  if (payload?.error) return payload.error;
  return fallback;
}

export async function supabaseRequest(path, options = {}) {
  if (!supabaseConfig.enabled) throw new Error('Supabase is not configured.');

  const headers = {
    apikey: supabaseConfig.key,
    ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${supabaseConfig.url}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(parseError(payload, 'Supabase request failed.'));
  }

  return payload;
}

const request = supabaseRequest;

export function getPublicStorageUrl(bucket, storagePath) {
  if (!supabaseConfig.enabled || !bucket || !storagePath) return '';
  const encodedPath = String(storagePath)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
  return `${supabaseConfig.url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
}

export async function uploadStorageObject(bucket, storagePath, file, accessToken) {
  const encodedPath = String(storagePath)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  return request(`/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
    method: 'POST',
    accessToken,
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'false',
    },
    body: file,
  });
}

export async function deleteStorageObjects(bucket, storagePaths, accessToken) {
  const prefixes = (storagePaths || []).filter(Boolean);
  if (!prefixes.length) return null;

  return request(`/storage/v1/object/${encodeURIComponent(bucket)}`, {
    method: 'DELETE',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes }),
  });
}

export function getStoredSession() {
  if (typeof window === 'undefined') return null;

  try {
    const saved = window.localStorage.getItem(sessionStorageKey);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function storeSession(session) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(sessionStorageKey, JSON.stringify(session));
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(sessionStorageKey);
}

export function consumeSessionFromHash() {
  if (typeof window === 'undefined' || !window.location.hash) return null;

  const params = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  const expiresIn = Number(params.get('expires_in') || 3600);

  if (!accessToken) return null;

  const session = {
    accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresIn * 1000,
  };

  storeSession(session);
  window.history.replaceState(null, '', getRedirectUrl().replace(window.location.origin, ''));
  return session;
}

export async function sendMagicLink(email) {
  return request('/auth/v1/otp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      create_user: true,
      options: {
        email_redirect_to: getRedirectUrl(),
      },
    }),
  });
}

export async function getCurrentUser(accessToken) {
  return request('/auth/v1/user', {
    method: 'GET',
    accessToken,
  });
}

export async function refreshSession(refreshToken) {
  const payload = await request('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  const session = {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token || refreshToken,
    expiresAt: Date.now() + Number(payload.expires_in || 3600) * 1000,
  };

  storeSession(session);
  return session;
}

export async function ensureFreshSession(session = getStoredSession()) {
  if (!session?.accessToken) return null;

  if (session.refreshToken && session.expiresAt && session.expiresAt - Date.now() < 60000) {
    return refreshSession(session.refreshToken);
  }

  return session;
}

export async function signOut(accessToken) {
  if (!accessToken) {
    clearStoredSession();
    return;
  }

  try {
    await request('/auth/v1/logout', {
      method: 'POST',
      accessToken,
    });
  } finally {
    clearStoredSession();
  }
}

export async function fetchSiteContent() {
  const rows = await request('/rest/v1/site_content?key=eq.main&select=content,updated_at&limit=1', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return rows?.[0] || null;
}

export async function saveSiteContent(content, accessToken) {
  const rows = await request('/rest/v1/site_content?on_conflict=key', {
    method: 'POST',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({
      key: 'main',
      content,
      updated_at: new Date().toISOString(),
    }),
  });

  return rows?.[0] || null;
}

export async function fetchAdminUser(email, accessToken) {
  const encodedEmail = encodeURIComponent(email);
  const rows = await request(`/rest/v1/admin_users?email=eq.${encodedEmail}&select=email&limit=1`, {
    method: 'GET',
    accessToken,
    headers: {
      Accept: 'application/json',
    },
  });

  return rows?.[0] || null;
}
