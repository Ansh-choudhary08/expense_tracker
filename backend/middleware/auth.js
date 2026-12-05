import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'token';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-only-fallback-secret-change-in-prod';
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.userId = payload.userId;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}
