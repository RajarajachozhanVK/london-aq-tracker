/**
 * models/userModel.js — User Database Queries
 *
 * Handles all database operations related to user accounts:
 * looking up users by username or email, and creating new accounts.
 * Used by the auth routes during login and registration.
 */

const { getDB, saveDB } = require('../db/init');

// find a user record by username — used during login
async function findByUsername(username) {
  const db = await getDB();
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  stmt.bind([username]);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

// find a user record by email — used to prevent duplicate registrations
async function findByEmail(email) {
  const db = await getDB();
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  stmt.bind([email]);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

// insert a new user with a bcrypt-hashed password
async function create(username, email, hashedPassword) {
  const db = await getDB();
  db.run(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, hashedPassword]
  );
  saveDB();
}

module.exports = { findByUsername, findByEmail, create };