import * as userService from '../services/userService.js';

/**
 * Get the authenticated user's profile including points, average
 * score and quiz history.
 */
export async function getProfile(req, res, next) {
  try {
    const profile = await userService.getUserProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}
