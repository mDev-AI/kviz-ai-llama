import jwt from 'jsonwebtoken';

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET is not defined. Set it in your environment.');
  return s;
}

export function signToken(payload, options = {}) {
  return jwt.sign(payload, getSecret(), { expiresIn: '24h', ...options });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}
