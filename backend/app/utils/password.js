import bcrypt from 'bcryptjs';

// Hash a plaintext password
export async function hashPassword(password) {
  if (!password) throw new Error('Password must be provided for hashing');
  return bcrypt.hash(password, 10);
}

// Compare plaintext vs hash
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}
