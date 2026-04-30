## Live Link

https://london-aq-tracker.onrender.com

## London Air Quality Tracker

A full-stack web application for searching, tracking, and monitoring air quality sites across London boroughs. Built as coursework for LCSCI7224 Web Services.

## Prerequisites

- Node.js v18 or higher — download from https://nodejs.org
- npm (included with Node.js)

## Installation & Running

1. Extract the project archive or clone the repository:
cd london-aq-tracker

2. Install dependencies:
npm install

3. Start the application:
npm start

4. Open your browser and navigate to:
http://localhost:3000

For development with automatic restart on file changes:
npm run dev

## Application Overview

The application provides five distinct pages:

1. **Homepage** — Landing page for visitors; dashboard with live data, maps, charts and tracked sites for authenticated users
2. **Login / Register** — Sliding panel authentication page for account creation and sign-in
3. **Site Search** — Search monitoring sites by London borough using the London Air Quality Network API
4. **Site Detail** — View pollution species, objectives, and chart visualisations for individual sites
5. **Tracked Sites** — Manage saved sites with filtering by data owner, site type, and data manager

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Node.js | Server-side JavaScript execution |
| Framework | Express.js | HTTP routing and middleware |
| View Engine | EJS | Server-side HTML templating |
| Database | SQLite via sql.js | User accounts and tracked sites storage |
| Authentication | bcrypt + express-session | Password hashing and session management |
| Charts | Chart.js (CDN) | Data visualisation on dashboard and detail pages |
| Maps | Leaflet.js (CDN) | Interactive monitoring site map |
| External API | London Air Quality Network | Air quality data source |

## Project Structure
london-aq-tracker/
├── app.js                  # Express server entry point
├── db/
│   └── init.js             # Database connection and table creation
├── middleware/
│   └── auth.js             # Route protection middleware
├── models/
│   ├── userModel.js        # User account database queries
│   └── trackedModel.js     # Tracked sites database queries
├── public/
│   ├── css/style.css       # Application stylesheet
│   └── js/main.js          # Client-side theme toggle
├── routes/
│   ├── home.js             # Homepage and dashboard
│   ├── auth.js             # Login, register, logout
│   ├── search.js           # Borough search and site tracking
│   ├── sites.js            # Individual site detail pages
│   └── tracked.js          # Tracked sites list and filters
├── views/
│   ├── partials/
│   │   ├── header.ejs      # Shared page header with navigation
│   │   └── footer.ejs      # Shared page footer
│   ├── index.ejs           # Homepage / dashboard
│   ├── auth.ejs            # Login and registration
│   ├── search.ejs          # Site search page
│   ├── site-detail.ejs     # Individual site detail
│   ├── tracked.ejs         # Tracked sites management
│   └── 404.ejs             # Not found error page
├── .env                    # Environment configuration
├── .gitignore              # Git ignore rules
├── package.json            # Node.js project manifest
└── README.md               # This file

## External API

All air quality data is sourced from the London Air Quality Network API:
https://www.londonair.org.uk/LondonAir/API/
