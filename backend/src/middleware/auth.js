import jwt from 'jsonwebtoken';

/** Exige un jeton JWT valide : `Authorization: Bearer <token>`. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentification requise' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.userId, role: payload.role };
    next();
  } catch (error) {
    const expired = error.name === 'TokenExpiredError';
    res.status(401).json({ message: expired ? 'Session expirée, veuillez vous reconnecter' : 'Jeton invalide' });
  }
}
