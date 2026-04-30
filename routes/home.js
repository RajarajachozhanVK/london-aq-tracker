/**
 * routes/home.js — Homepage and Dashboard
 *
 * For unauthenticated visitors: renders a landing page with info
 * about the tool and prompts to log in.
 *
 * For authenticated users: renders a dashboard with tracked sites,
 * live air quality index data from the Hourly MonitoringIndex API,
 * an interactive Leaflet map, and Chart.js visualisations.
 */

const express = require('express');
const router = express.Router();
const tracked = require('../models/trackedModel');

// helper to safely extract the Site array from the API response
// the API nests sites inside SiteObjectives.Site
function extractSites(data) {
  if (data.SiteObjectives && data.SiteObjectives.Site) {
    const s = data.SiteObjectives.Site;
    return Array.isArray(s) ? s : [s];
  }
  return [];
}

router.get('/', async (req, res) => {
  let dashboardSites = [];
  let liveSites = [];

  // fetch live hourly air quality readings for all of London
  try {
    const resp = await fetch('https://api.erg.ic.ac.uk/AirQuality/Hourly/MonitoringIndex/GroupName=London/Json');
    if (resp.ok) {
      const data = await resp.json();
      if (data.HourlyAirQualityIndex && data.HourlyAirQualityIndex.LocalAuthority) {
        let authorities = data.HourlyAirQualityIndex.LocalAuthority;
        if (!Array.isArray(authorities)) authorities = [authorities];

        // extract individual species readings from each site
        for (const auth of authorities) {
          let sites = auth.Site;
          if (!sites) continue;
          if (!Array.isArray(sites)) sites = [sites];
          for (const site of sites) {
            let species = site.Species;
            if (!species) continue;
            if (!Array.isArray(species)) species = [species];
            for (const sp of species) {
              if (sp['@AirQualityIndex'] && sp['@AirQualityIndex'] !== '0') {
                liveSites.push({
                  siteName: site['@SiteName'] || 'Unknown',
                  siteCode: site['@SiteCode'] || '',
                  latitude: site['@Latitude'] || '',
                  longitude: site['@Longitude'] || '',
                  species: sp['@SpeciesCode'] || '',
                  index: parseInt(sp['@AirQualityIndex']) || 0,
                  band: sp['@AirQualityBand'] || 'N/A'
                });
              }
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('Live index fetch failed:', err.message);
  }

  // deduplicate — keep the highest reading per site
  const siteMap = {};
  for (const reading of liveSites) {
    if (!siteMap[reading.siteCode] || reading.index > siteMap[reading.siteCode].index) {
      siteMap[reading.siteCode] = reading;
    }
  }
  liveSites = Object.values(siteMap).sort((a, b) => b.index - a.index).slice(0, 20);

  // if logged in, load the user's tracked sites with objective data
  if (req.session.user) {
    dashboardSites = await tracked.getAllForUser(req.session.user.id);

    // fetch API data for the first 6 tracked sites to show on dashboard
    const toShow = dashboardSites.slice(0, 6);
    for (let i = 0; i < toShow.length; i++) {
      try {
        const apiUrl = 'https://api.erg.ic.ac.uk/AirQuality/Annual/MonitoringObjective/GroupName=' +
          encodeURIComponent(toShow[i].group_name) + '/Json';
        const resp = await fetch(apiUrl);
        if (resp.ok) {
          const json = await resp.json();
          const sites = extractSites(json);
          const match = sites.find(s => s['@SiteCode'] === toShow[i].site_code);
          if (match) {
            let obj = match.Objective || [];
            if (!Array.isArray(obj)) obj = [obj];
            toShow[i].objectives = obj;
            toShow[i].latitude = match['@Latitude'] || '';
            toShow[i].longitude = match['@Longitude'] || '';
          } else {
            toShow[i].objectives = [];
          }
        }
      } catch (err) {
        toShow[i].objectives = [];
      }
    }
  }

  res.render('index', {
    title: 'London Air Quality Tracker',
    dashboardSites,
    liveSites
  });
});

module.exports = router;