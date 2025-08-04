import * as authService from '../services/authService.js';

/**
 * Controller for user registration. Expects `name`, `email` and
 * `password` in the request body. Returns the created user and a
 * JWT on success.
 */
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    const { user, token } = await authService.register({ name, email, password });
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email }, token });
  } catch (err) {
    next(err);
  }
}

/**
 * Controller for user login. Expects `email` and `password` in the
 * request body. Returns the authenticated user and a JWT on success.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const { user, token } = await authService.login({ email, password });
    res.json({ user: { id: user.id, name: user.name, email: user.email }, token });
  } catch (err) {
    next(err);
  }
}
