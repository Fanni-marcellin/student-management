// Les photos sont stockées dans la collection `Image` (MongoDB) et servies par /api/images/:id.
import prisma from '../lib/prisma.js';
import { isObjectId } from './validators.js';

export const imageUrl = (id) => (id ? `/api/images/${id}` : null);

/** Enregistre le fichier reçu par multer (mémoire) et retourne l'identifiant de l'image. */
export async function saveImage(file) {
  if (!file) return null;
  const image = await prisma.image.create({
    data: { data: file.buffer, contentType: file.mimetype },
    select: { id: true },
  });
  return image.id;
}

/** Supprime une image sans jamais faire échouer l'appelant. */
export async function removeImage(id) {
  if (!id || !isObjectId(id)) return;
  await prisma.image.delete({ where: { id } }).catch(() => {});
}

/** Remplace `photo` (id) par son URL publique. */
export const withPhotoUrl = (record) =>
  record ? { ...record, photo: imageUrl(record.photo) } : record;

/** Même chose pour l'étudiant imbriqué dans une présence / un retard / une absence. */
export const withNestedPhotoUrl = (record) =>
  record && record.etudiant
    ? { ...record, etudiant: withPhotoUrl(record.etudiant) }
    : record;
