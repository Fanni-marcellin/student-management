// Réception des photos en mémoire (elles sont ensuite enregistrées dans MongoDB).
import multer from 'multer';

const ALLOWED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Le fichier doit être une image (JPG, PNG, GIF ou WebP)'));
  },
});
