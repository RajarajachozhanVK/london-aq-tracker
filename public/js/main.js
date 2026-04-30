/**
 * main.js — Client-Side Scripts
 *
 * Handles the light/dark theme toggle with localStorage persistence.
 * The application is primarily server-rendered with EJS, so this file
 * only contains progressive enhancement functionality.
 */

(function() {
  var toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  // restore the user's saved theme preference
  var saved = localStorage.getItem('aq-theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }

  // toggle between dark and light mode on click
  toggle.addEventListener('click', function() {
    var current = document.documentElement.getAttribute('data-theme');
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('aq-theme', next);
  });
})();