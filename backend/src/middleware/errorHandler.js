import multer from 'multer';

export function notFound(req, res) {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? "L'image ne doit pas dépasser 5 Mo" : err.message;
    return res.status(400).json({ message });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Données trop volumineuses' });
  }
  if (err?.message === 'Origine non autorisée par CORS') {
    return res.status(403).json({ message: err.message });
  }
  console.error('Erreur non gérée :', err);
  res.status(err.status || 500).json({ message: err.message || 'Erreur interne du serveur' });
}
