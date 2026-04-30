/**
 * routes/tracked.js — Tracked Sites Routes
 *
 * Displays the authenticated user's list of tracked monitoring sites
 * with filtering by data owner, site type, and data manager.
 * Users can remove sites from their list via a POST request.
 * Filter values are passed as query parameters in the URL.
 */

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const tracked = require('../models/trackedModel');

// GET /tracked — show tracked sites with optional filters
router.get('/', requireLogin, async (req, res) => {
  const userId = req.session.user.id;

  // read any active filter values from the query string
  const filters = {
    owner: req.query.owner || '',
    type: req.query.type || '',
    manager: req.query.manager || ''
  };

  // fetch filtered results and available filter options
  const sites = await tracked.getFiltered(userId, filters);
  const filterOptions = await tracked.getFilterChoices(userId);

  res.render('tracked', {
    title: 'Tracked Sites',
    sites,
    filters,
    filterOptions
  });
});

// POST /tracked/remove — delete a site from the tracked list
router.post('/remove', requireLogin, async (req, res) => {
  await tracked.removeSite(req.session.user.id, req.body.siteCode);
  res.redirect('/tracked');
});

module.exports = router;