import {
  deleteStorageObjects,
  getPublicStorageUrl,
  uploadStorageObject,
} from '../data/supabaseClient.js';

export const mediaBucket = 'gallery';
export const maxImageBytes = 10 * 1024 * 1024;
export const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function validateImageFile(file) {
  if (!file) return 'Fail puudub.';
  if (!acceptedImageTypes.includes(file.type)) return 'Lubatud on JPEG-, PNG- ja WebP-pildid.';
  if (file.size > maxImageBytes) return 'Pilt võib olla kuni 10 MB.';
  return '';
}

function safeExtension(file) {
  const extension = String(file.name || '').split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'webp'].includes(extension)) return extension === 'jpeg' ? 'jpg' : extension;
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/webp') return 'webp';
  return 'jpg';
}

export function createUniqueStoragePath(folder, file) {
  const uniqueId = globalThis.crypto?.randomUUID?.()
    || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${folder}/${uniqueId}.${safeExtension(file)}`;
}

export async function uploadImage(folder, file, accessToken) {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const storagePath = createUniqueStoragePath(folder, file);
  await uploadStorageObject(mediaBucket, storagePath, file, accessToken);
  return {
    storage_path: storagePath,
    public_url: getPublicStorageUrl(mediaBucket, storagePath),
  };
}

export async function deleteImages(storagePaths, accessToken) {
  return deleteStorageObjects(mediaBucket, storagePaths, accessToken);
}
