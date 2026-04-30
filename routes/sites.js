/**
 * routes/sites.js — Site Detail Routes
 *
 * Displays detailed information about a single monitoring site
 * including all pollution species and their objectives.
 * Uses a path parameter (:siteCode) to identify the site
 * and a query parameter (?group=) to fetch from the correct borough.
 * Users can track or untrack the site from this page.
 */

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const tracked = require('../models/trackedModel');

// helper to extract sites from the nested API response
function extractSites(data) {
  if (data.SiteObjectives && data.SiteObjectives.Site) {
    const s = data.SiteObjectives.Site;
    return Array.isArray(s) ? s : [s];
  }
  return [];
}

// GET /sites/:siteCode — show the detail page for one site
router.get('/:siteCode', requireLogin, async (req, res) => {
  const siteCode = req.params.siteCode;
  const groupName = req.query.group || '';
  let siteInfo = null;
  let objectives = [];

  if (groupName) {
    try {
      const url = 'https://api.erg.ic.ac.uk/AirQuality/Annual/MonitoringObjective/GroupName=' +
        encodeURIComponent(groupName) + '/Json';
      const resp = await fetch(url);

      if (resp.ok) {
        const data = await resp.json();
        const allSites = extractSites(data);

        // find the specific site in the borough results
        const match = allSites.find(s => s['@SiteCode'] === siteCode);

        if (match) {
          siteInfo = {
            siteCode: match['@SiteCode'],
            siteName: match['@SiteName'],
            siteType: match['@SiteType'] || 'N/A',
            dataOwner: match['@DataOwner'] || 'N/A',
            dataManager: match['@DataManager'] || 'N/A',
            latitude: match['@Latitude'] || '',
            longitude: match['@Longitude'] || '',
            groupName: groupName
          };

          // objectives may be a single object or an array
          let rawObj = match.Objective || [];
          if (!Array.isArray(rawObj)) rawObj = [rawObj];
          objectives = rawObj;
        }
      }
    } catch (err) {
      console.error('Error loading site detail:', err.message);
    }
  }

  const isTracked = siteInfo
    ? await tracked.checkIfTracked(req.session.user.id, siteCode)
    : false;

  res.render('site-detail', {
    title: siteInfo ? siteInfo.siteName : 'Site Detail',
    site: siteInfo,
    objectives,
    tracked: isTracked,
    groupName
  });
});

// POST /sites/:siteCode/track — add site from the detail page
router.post('/:siteCode/track', requireLogin, async (req, res) => {
  const siteCode = req.params.siteCode;
  const { siteName, groupName, siteType, dataOwner, dataManager } = req.body;

  await tracked.addSite(req.session.user.id, {
    siteCode, siteName, groupName, siteType, dataOwner, dataManager
  });

  res.redirect('/sites/' + siteCode + '?group=' + encodeURIComponent(groupName));
});

// POST /sites/:siteCode/untrack — remove site from the detail page
router.post('/:siteCode/untrack', requireLogin, async (req, res) => {
  const siteCode = req.params.siteCode;
  const groupName = req.body.groupName || '';

  await tracked.removeSite(req.session.user.id, siteCode);
  res.redirect('/sites/' + siteCode + '?group=' + encodeURIComponent(groupName));
});

module.exports = router;