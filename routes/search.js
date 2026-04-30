/**
 * routes/search.js — Site Search Routes
 *
 * Allows authenticated users to search for monitoring sites by
 * London borough. Fetches borough groups from the GetGroups API
 * and site data from the GetGroupAllObjective API.
 * Users can track sites directly from search results.
 */

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const tracked = require('../models/trackedModel');

// filter the API groups to only show London boroughs
const LONDON_BOROUGHS = [
  'barkinganddagenham', 'barnet', 'bexley', 'brent', 'bromley',
  'camden', 'cityoflondon', 'croydon', 'ealing', 'enfield',
  'greenwich', 'hackney', 'hammersmithandfulham', 'haringey', 'harrow',
  'havering', 'hillingdon', 'hounslow', 'islington',
  'kensingtonandchelsea', 'kingston', 'lambeth', 'lewisham',
  'merton', 'newham', 'redbridge', 'richmond', 'southwark',
  'sutton', 'towerhamlets', 'walthamforest', 'wandsworth', 'westminster'
];

// helper to extract the Site array from the nested API response
function extractSites(data) {
  if (data.SiteObjectives && data.SiteObjectives.Site) {
    const s = data.SiteObjectives.Site;
    return Array.isArray(s) ? s : [s];
  }
  return [];
}

// GET /search — display borough selector and search results
router.get('/', requireLogin, async (req, res) => {
  const selectedGroup = req.query.group || null;
  let groups = [];
  let sites = [];

  // fetch all available borough groups from the API
  try {
    const resp = await fetch('https://api.erg.ic.ac.uk/AirQuality/Information/Groups/Json');
    if (resp.ok) {
      const data = await resp.json();
      const allGroups = data.Groups.Group || [];
      groups = allGroups.filter(g => LONDON_BOROUGHS.includes(g['@GroupName']));
    }
  } catch (err) {
    console.error('Could not load groups:', err.message);
  }

  // if a borough was selected, fetch its monitoring sites
  if (selectedGroup) {
    try {
      const resp = await fetch(
        'https://api.erg.ic.ac.uk/AirQuality/Annual/MonitoringObjective/GroupName=' +
        encodeURIComponent(selectedGroup) + '/Json'
      );
      if (resp.ok) {
        const data = await resp.json();
        const rawSites = extractSites(data);

        // reshape each site and check tracking status
        for (let i = 0; i < rawSites.length; i++) {
          const s = rawSites[i];
          const obj = s.Objective || [];
          sites.push({
            siteCode: s['@SiteCode'],
            siteName: s['@SiteName'],
            siteType: s['@SiteType'] || 'N/A',
            dataOwner: s['@DataOwner'] || 'N/A',
            dataManager: s['@DataManager'] || 'N/A',
            latitude: s['@Latitude'] || '',
            longitude: s['@Longitude'] || '',
            objectives: Array.isArray(obj) ? obj : [obj],
            tracked: await tracked.checkIfTracked(req.session.user.id, s['@SiteCode'])
          });
        }
      }
    } catch (err) {
      console.error('Could not load sites:', err.message);
    }
  }

  res.render('search', { title: 'Search Sites', groups, sites, selectedGroup });
});

// POST /search/track — add a site to the user's tracked list
router.post('/track', requireLogin, async (req, res) => {
  const { siteCode, siteName, groupName, siteType, dataOwner, dataManager } = req.body;
  await tracked.addSite(req.session.user.id, {
    siteCode, siteName, groupName, siteType, dataOwner, dataManager
  });
  res.redirect('/search?group=' + encodeURIComponent(groupName));
});

module.exports = router;