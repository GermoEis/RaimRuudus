import { supabaseRequest } from '../data/supabaseClient.js';
import { deleteImages, uploadImage } from './mediaService.js';

export async function fetchGalleryImages(accessToken) {
  const rows = await supabaseRequest('/rest/v1/gallery_images?select=*&order=sort_order.asc,created_at.desc', {
    method: 'GET',
    accessToken,
    headers: { Accept: 'application/json' },
  });
  return Array.isArray(rows) ? rows : [];
}

export async function uploadGalleryImages(files, accessToken, currentCount = 0) {
  const created = [];

  for (const [offset, file] of Array.from(files).entries()) {
    const image = await uploadImage('gallery', file, accessToken);
    const rows = await supabaseRequest('/rest/v1/gallery_images', {
      method: 'POST',
      accessToken,
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        ...image,
        title: file.name.replace(/\.[^.]+$/, ''),
        alt_text: '',
        description: '',
        sort_order: (currentCount + offset) * 10,
        is_visible: true,
        is_featured: false,
      }),
    });
    if (rows?.[0]) created.push(rows[0]);
  }

  return created;
}

export async function updateGalleryImage(image, accessToken) {
  const rows = await supabaseRequest(`/rest/v1/gallery_images?id=eq.${encodeURIComponent(image.id)}`, {
    method: 'PATCH',
    accessToken,
    headers: {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      title: image.title || null,
      alt_text: image.alt_text || null,
      description: image.description || null,
      sort_order: Number(image.sort_order) || 0,
      is_visible: image.is_visible !== false,
      is_featured: Boolean(image.is_featured),
    }),
  });
  return rows?.[0] || image;
}

export async function saveGalleryOrder(images, accessToken) {
  return Promise.all(images.map((image, index) => updateGalleryImage({
    ...image,
    sort_order: index * 10,
  }, accessToken)));
}

export async function deleteGalleryImage(image, accessToken) {
  await supabaseRequest(`/rest/v1/gallery_images?id=eq.${encodeURIComponent(image.id)}`, {
    method: 'DELETE',
    accessToken,
    headers: { Prefer: 'return=minimal' },
  });
  await deleteImages([image.storage_path], accessToken);
}
