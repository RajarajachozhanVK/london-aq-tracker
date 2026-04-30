/**
 * app.js — Main Application Entry Point
 *
 * Configures the Express server with EJS templating, session-based
 * authentication, static file serving, and route mounting.
 * The database is initialised before the server starts listening.
 */

require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const { initDB } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 3000;

// configure EJS as the view engine for server-side rendering
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// serve static assets (CSS, client JS) from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// parse URL-encoded form submissions and JSON request bodies
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// set up session handling — cookies expire after 2 hours
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 2 }
}));

// make the logged-in user object available in every EJS template
// this lets the navigation bar show different links based on auth state
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// mount route modules — each handles a section of the application
app.use('/', require('./routes/home'));
app.use('/auth', require('./routes/auth'));
app.use('/search', require('./routes/search'));
app.use('/sites', require('./routes/sites'));
app.use('/tracked', require('./routes/tracked'));

// catch-all 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// initialise the database tables, then start the server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log('Server running at http://localhost:' + PORT);
  });
}).catch(err => {
  console.error('Failed to initialise database:', err);
});