/**
 * middleware/auth.js — Authentication Middleware
 *
 * Provides a reusable middleware function that checks whether the
 * current request has an authenticated session. If not, the user
 * is redirected to the login page. Applied to all protected routes
 * (search, tracked sites, site detail).
 */

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  next();
}

module.exports = { requireLogin };