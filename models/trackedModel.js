/**
 * models/trackedModel.js — Tracked Sites Database Queries
 *
 * Handles all CRUD operations for the tracked_sites table:
 * listing, checking, adding, removing, and filtering tracked sites.
 * Each function is async because sql.js requires awaiting getDB().
 */

const { getDB, saveDB } = require('../db/init');

// helper — execute a SELECT query and return all matching rows
async function queryAll(sql, params) {
  const db = await getDB();
  const stmt = db.prepare(sql);
  if (params) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// retrieve all tracked sites for a specific user, newest first
async function getAllForUser(userId) {
  return queryAll(
    'SELECT * FROM tracked_sites WHERE user_id = ? ORDER BY date_added DESC',
    [userId]
  );
}

// check whether a user is already tracking a particular site
async function checkIfTracked(userId, siteCode) {
  const rows = await queryAll(
    'SELECT id FROM tracked_sites WHERE user_id = ? AND site_code = ?',
    [userId, siteCode]
  );
  return rows.length > 0;
}

// add a monitoring site to the user's tracked list
// INSERT OR IGNORE prevents errors if the site is already tracked
async function addSite(userId, data) {
  const db = await getDB();
  db.run(
    'INSERT OR IGNORE INTO tracked_sites (user_id, site_code, site_name, group_name, site_type, data_owner, data_manager) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, data.siteCode, data.siteName, data.groupName, data.siteType, data.dataOwner, data.dataManager]
  );
  saveDB();
}

// remove a site from the user's tracked list
async function removeSite(userId, siteCode) {
  const db = await getDB();
  db.run(
    'DELETE FROM tracked_sites WHERE user_id = ? AND site_code = ?',
    [userId, siteCode]
  );
  saveDB();
}

// get the distinct values available for each filter dropdown
// only returns options that exist in the user's tracked list
async function getFilterChoices(userId) {
  const owners = await queryAll(
    'SELECT DISTINCT data_owner FROM tracked_sites WHERE user_id = ? AND data_owner IS NOT NULL ORDER BY data_owner',
    [userId]
  );
  const types = await queryAll(
    'SELECT DISTINCT site_type FROM tracked_sites WHERE user_id = ? AND site_type IS NOT NULL ORDER BY site_type',
    [userId]
  );
  const managers = await queryAll(
    'SELECT DISTINCT data_manager FROM tracked_sites WHERE user_id = ? AND data_manager IS NOT NULL ORDER BY data_manager',
    [userId]
  );
  return {
    owners: owners.map(r => r.data_owner),
    types: types.map(r => r.site_type),
    managers: managers.map(r => r.data_manager)
  };
}

// return tracked sites matching the user's selected filter criteria
// builds the SQL dynamically based on which filters are active
async function getFiltered(userId, filters) {
  let sql = 'SELECT * FROM tracked_sites WHERE user_id = ?';
  const params = [userId];

  if (filters.owner) {
    sql += ' AND data_owner = ?';
    params.push(filters.owner);
  }
  if (filters.type) {
    sql += ' AND site_type = ?';
    params.push(filters.type);
  }
  if (filters.manager) {
    sql += ' AND data_manager = ?';
    params.push(filters.manager);
  }

  sql += ' ORDER BY date_added DESC';
  return queryAll(sql, params);
}

module.exports = {
  getAllForUser,
  checkIfTracked,
  addSite,
  removeSite,
  getFilterChoices,
  getFiltered
};