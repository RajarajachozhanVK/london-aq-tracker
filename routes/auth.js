/**
 * routes/auth.js — Authentication Routes
 *
 * Handles user login, registration, and logout.
 * Passwords are hashed with bcrypt before storage.
 * Sessions are created on successful login or registration.
 * The sliding auth page (auth.ejs) serves both forms.
 */

const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const users = require('../models/userModel');

const SALT_ROUNDS = 10;

// GET /auth/login — show the auth page in login mode
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('auth', { title: 'Welcome', error: null, mode: 'login' });
});

// GET /auth/register — show the auth page in register mode
router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('auth', { title: 'Welcome', error: null, mode: 'register' });
});

// POST /auth/login — validate credentials and create session
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('auth', { title: 'Welcome', error: 'Please fill in both fields.', mode: 'login' });
  }

  // look up the user in the database
  const user = await users.findByUsername(username.trim());
  if (!user) {
    return res.render('auth', { title: 'Welcome', error: 'Wrong username or password.', mode: 'login' });
  }

  // compare the submitted password against the stored hash
  const passwordOk = await bcrypt.compare(password, user.password_hash);
  if (!passwordOk) {
    return res.render('auth', { title: 'Welcome', error: 'Wrong username or password.', mode: 'login' });
  }

  // store user info in the session (never the password hash)
  req.session.user = { id: user.id, username: user.username, email: user.email };
  res.redirect('/');
});

// POST /auth/register — create account and auto-login
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  // validate all fields are present
  if (!username || !email || !password) {
    return res.render('auth', { title: 'Welcome', error: 'All fields are required.', mode: 'register' });
  }
  if (password.length < 6) {
    return res.render('auth', { title: 'Welcome', error: 'Password needs at least 6 characters.', mode: 'register' });
  }

  // check for existing accounts with the same username or email
  if (await users.findByUsername(username.trim())) {
    return res.render('auth', { title: 'Welcome', error: 'That username is taken.', mode: 'register' });
  }
  if (await users.findByEmail(email.trim())) {
    return res.render('auth', { title: 'Welcome', error: 'That email is already registered.', mode: 'register' });
  }

  try {
    // hash the password and store the new user
    const hashedPw = await bcrypt.hash(password, SALT_ROUNDS);
    await users.create(username.trim(), email.trim().toLowerCase(), hashedPw);

    // log them in immediately after registration
    const newUser = await users.findByUsername(username.trim());
    req.session.user = { id: newUser.id, username: newUser.username, email: newUser.email };
    res.redirect('/');
  } catch (err) {
    console.error('Registration failed:', err);
    res.render('auth', { title: 'Welcome', error: 'Something went wrong.', mode: 'register' });
  }
});

// POST /auth/logout — destroy the session and redirect home
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;