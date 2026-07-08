# LOCO NEWS UI Prototype

LOCO NEWS is a frontend-only Flask prototype for a smart road alert and traffic reporting platform. The goal of this build is visual quality, responsive UX, dashboard exploration, and testing the startup product feel before any real backend work begins.

## What Is Included

- Modern dark startup landing page
- Animated smart-city hero background
- Feature cards for traffic alerts, accident reporting, notifications, GPS tracking, verification, and AI readiness
- Fake live map preview with accident, traffic, flood, and route-warning markers
- Animated statistics counters
- Responsive dashboard with sidebar, topbar search, user chip, notification bell, emergency banner, fake map, nearby alerts, traffic cards, reports, leaderboard, and notifications
- Report modal with upload field, report type, severity, description, location, and demo submit behavior
- Static JSON demo data only
- Flask used only to serve pages and static assets

## Tech Stack

- Python Flask
- HTML/Jinja templates
- Tailwind CSS CDN
- Vanilla JavaScript
- Static JSON demo data

No database, authentication, Firebase, or production backend logic is included in this prototype.

## Project Structure

```text
.
├── app/
│   ├── routes.py
│   ├── static/
│   │   ├── css/styles.css
│   │   ├── data/demo-data.json
│   │   └── js/prototype.js
│   ├── templates/
│   │   ├── base.html
│   │   ├── landing.html
│   │   ├── dashboard.html
│   │   └── components/
│   │       ├── nav.html
│   │       └── dashboard_shell.html
│   └── __init__.py
├── requirements.txt
├── run.py
└── README.md
```

## Run Locally

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

Open:

```text
http://127.0.0.1:5000
```

Dashboard:

```text
http://127.0.0.1:5000/dashboard
```

Open the report modal directly:

```text
http://127.0.0.1:5000/dashboard?report=1
```

## Demo Data

All prototype content is in:

```text
app/static/data/demo-data.json
```

Edit that file to change alerts, reports, counters, leaderboard users, and notifications.

## Notes

This is intentionally not a production app. It is a polished UI/UX prototype designed for testing layout, interaction, responsiveness, and visual direction before adding real auth, databases, maps, or notification services.
