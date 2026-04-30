/**
 * db/init.js — Database Connection and Schema
 *
 * Uses sql.js (a pure-JavaScript SQLite implementation) to manage
 * the application database. The database file is persisted to disk
 * as tracker.db and loaded into memory on startup.
 *
 * Exports getDB() for obtaining the connection, initDB() for
 * creating tables, and saveDB() for writing changes to disk.
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'tracker.db');
let db;

// return the active database connection, creating one if needed
async function getDB() {
  if (db) return db;

  const SQL = await initSqlJs();

  // load existing database from disk, or create a fresh one
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // enable foreign key enforcement
  db.run('PRAGMA foreign_keys = ON');
  return db;
}

// persist the in-memory database back to the file on disk
function saveDB() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

// create the required tables if they don't already exist
async function initDB() {
  const conn = await getDB();

  // users table — stores registered accounts with hashed passwords
  conn.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // tracked_sites table — stores which monitoring sites each user follows
  // the UNIQUE constraint on (user_id, site_code) prevents duplicate tracking
  conn.run(`
    CREATE TABLE IF NOT EXISTS tracked_sites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      site_code TEXT NOT NULL,
      site_name TEXT NOT NULL,
      group_name TEXT,
      site_type TEXT,
      data_owner TEXT,
      data_manager TEXT,
      date_added DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, site_code)
    )
  `);

  saveDB();
  console.log('Database initialised.');
}

module.exports = { getDB, initDB, saveDB };