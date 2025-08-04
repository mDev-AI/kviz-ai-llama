import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

const prisma = new PrismaClient();

/**
 * Register a new user. Throws an error if the email is already in use.
 *
 * @param {Object} data - Registration data
 * @param {string} data.name - The user's name
 * @param {string} data.email - The user's email
 * @param {string} data.password - The user's plaintext password
 * @returns {Promise<{ user: Object, token: string }>} The created user and a JWT
 */
export async function register({ name, email, password }) {
  // Check if the user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('A user with that email already exists');
  }
  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed
    }
  });
  const token = signToken({ userId: user.id });
  return { user, token };
}

/**
 * Authenticate a user. If the email or password do not match an existing
 * user an error is thrown.
 *
 * @param {Object} data - Login data
 * @param {string} data.email - The user's email
 * @param {string} data.password - The user's plaintext password
 * @returns {Promise<{ user: Object, token: string }>} The authenticated user and a JWT
 */
export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error('Invalid email or password');
  }
  const valid = await comparePassword(password, user.password);
  if (!valid) {
    throw new Error('Invalid email or password');
  }
  const token = signToken({ userId: user.id });
  return { user, token };
}
