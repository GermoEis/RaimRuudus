import { supabaseRequest } from '../data/supabaseClient.js';
import { deleteImages, uploadImage } from './mediaService.js';

const postSelect = '*,post_images(*)';

function normalizePost(post) {
  return {
    ...post,
    post_images: Array.isArray(post?.post_images)
      ? [...post.post_images].sort((a, b) => a.sort_order - b.sort_order)
      : [],
  };
}

export function slugifyPostTitle(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90) || `postitus-${Date.now()}`;
}

export function getPostHref(slug) {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/postitus/${encodeURIComponent(slug)}`;
}

export async function fetchPublishedPosts() {
  const rows = await supabaseRequest(`/rest/v1/posts?select=${postSelect}&order=published_at.desc,sort_order.asc`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return Array.isArray(rows) ? rows.map(normalizePost) : [];
}

export async function fetchPostBySlug(slug) {
  const rows = await supabaseRequest(`/rest/v1/posts?slug=eq.${encodeURIComponent(slug)}&select=${postSelect}&limit=1`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return rows?.[0] ? normalizePost(rows[0]) : null;
}

export async function fetchAdminPosts(accessToken) {
  const rows = await supabaseRequest(`/rest/v1/posts?select=${postSelect}&order=created_at.desc`, {
    method: 'GET',
    accessToken,
    headers: { Accept: 'application/json' },
  });
  return Array.isArray(rows) ? rows.map(normalizePost) : [];
}

export async function isPostSlugAvailable(slug, postId, accessToken) {
  const idFilter = postId ? `&id=neq.${encodeURIComponent(postId)}` : '';
  const rows = await supabaseRequest(`/rest/v1/posts?slug=eq.${encodeURIComponent(slug)}${idFilter}&select=id&limit=1`, {
    method: 'GET',
    accessToken,
    headers: { Accept: 'application/json' },
  });
  return !rows?.length;
}

export async function savePost(post, accessToken) {
  const payload = {
    title: post.title.trim(),
    slug: post.slug.trim(),
    excerpt: post.excerpt?.trim() || null,
    content: post.content?.trim() || null,
    cover_image_path: post.cover_image_path || null,
    cover_image_url: post.cover_image_url || null,
    status: post.status || 'draft',
    published_at: post.status === 'published'
      ? (post.published_at || new Date().toISOString())
      : (post.published_at || null),
    sort_order: Number(post.sort_order) || 0,
    facebook_post_url: post.facebook_post_url?.trim() || null,
    show_facebook_embed: Boolean(post.show_facebook_embed),
  };

  const isUpdate = Boolean(post.id);
  const rows = await supabaseRequest(isUpdate
    ? `/rest/v1/posts?id=eq.${encodeURIComponent(post.id)}`
    : '/rest/v1/posts', {
    method: isUpdate ? 'PATCH' : 'POST',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(payload),
  });
  return rows?.[0] ? normalizePost(rows[0]) : null;
}

export async function uploadPostCover(file, accessToken) {
  return uploadImage('posts/covers', file, accessToken);
}

export async function addPostImages(postId, files, accessToken, currentCount = 0) {
  const created = [];
  for (const [offset, file] of Array.from(files).entries()) {
    const image = await uploadImage(`posts/${postId}`, file, accessToken);
    const rows = await supabaseRequest('/rest/v1/post_images', {
      method: 'POST',
      accessToken,
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        post_id: postId,
        ...image,
        alt_text: '',
        sort_order: (currentCount + offset) * 10,
      }),
    });
    if (rows?.[0]) created.push(rows[0]);
  }
  return created;
}

export async function updatePostImage(image, accessToken) {
  const rows = await supabaseRequest(`/rest/v1/post_images?id=eq.${encodeURIComponent(image.id)}`, {
    method: 'PATCH',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({ alt_text: image.alt_text || null, sort_order: Number(image.sort_order) || 0 }),
  });
  return rows?.[0] || image;
}

export async function deletePostImage(image, accessToken) {
  await supabaseRequest(`/rest/v1/post_images?id=eq.${encodeURIComponent(image.id)}`, {
    method: 'DELETE',
    accessToken,
    headers: { Prefer: 'return=minimal' },
  });
  await deleteImages([image.storage_path], accessToken);
}

export async function deletePost(post, accessToken) {
  const paths = [post.cover_image_path, ...(post.post_images || []).map((image) => image.storage_path)].filter(Boolean);
  await supabaseRequest(`/rest/v1/posts?id=eq.${encodeURIComponent(post.id)}`, {
    method: 'DELETE',
    accessToken,
    headers: { Prefer: 'return=minimal' },
  });
  await deleteImages(paths, accessToken);
}
