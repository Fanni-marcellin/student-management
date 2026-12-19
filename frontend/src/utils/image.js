// src/utils/image.js
// Réduit une photo côté navigateur avant l'envoi (≈ 60-150 Ko au lieu de plusieurs Mo).
export async function compressImage(file, { maxSize = 640, quality = 0.85 } = {}) {
  if (!file || !file.type.startsWith('image/')) return file;
  if (file.type === 'image/gif') return file; // on conserve les GIF animés tels quels

  try {
    const bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg' });
  } catch {
    return file; // format non décodable : on laisse le serveur décider
  }
}
