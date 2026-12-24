# CRM Mini App

I built this small CRM to keep contacts, deals and emails in one place. It uses **Django REST Framework** and **React**, and every record sits behind a login.

**[Try the live demo](https://mustaphaukizuru.github.io/crm-mini-app/)** with invented data. No sign-up needed.

![Dashboard with pipeline value, deals and email activity](docs/screenshots/dashboard.png)

| Contacts | Deals |
|---|---|
| ![Contact list with search and status filter](docs/screenshots/contacts.png) | ![Deals by stage](docs/screenshots/deals.png) |

*The people, companies and figures in these screenshots are invented. `seed_demo` creates them.*

---

## Features

### Access
- Every endpoint needs a signed-in user, and a test checks each one
- Login attempts are limited to 10 a minute per address
- Signing out revokes the token on the server
- In production the app needs its own `SECRET_KEY`, or it will not start

### Contacts
- Add, edit, delete contacts with full profile (name, email, phone, company, position)
- Status tracking: Lead → Prospect → Customer → Inactive
- Search by name, email, or company
- Filter by status
- Automatic deal count and total deal value per contact

### Deals
- Full sales pipeline: Prospecting → Proposal → Negotiation → Closed Won / Lost
- Deal value tracking with live pipeline total
- Link deals to contacts
- Filter by stage
- Expected close date tracking

### Email Log
- Log inbound and outbound emails per contact
- Expandable email body view
- Filter by direction or contact
- Full email history timeline

### Dashboard
- Live stats: total contacts, pipeline value, deals won, revenue
- Charts: contact status breakdown, deal status, email activity
- Built with Recharts

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Backend   | Python 3.13, Django 5.2, Django REST Framework |
| Frontend  | React 18, Recharts, React Router, Axios |
| Database  | SQLite (local) / PostgreSQL (production) |
| Deployment| Render.com (free tier) |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login/` | Exchange username and password for a token |
| POST | `/api/auth/logout/` | Revoke the token |
| GET | `/api/auth/me/` | The signed-in user |
| GET/POST | `/api/contacts/` | List / create contacts |
| GET/PATCH/DELETE | `/api/contacts/{id}/` | Get / update / delete contact |
| GET/POST | `/api/deals/` | List / create deals |
| GET/PATCH/DELETE | `/api/deals/{id}/` | Get / update / delete deal |
| GET/POST | `/api/emaillogs/` | List / create email logs |
| DELETE | `/api/emaillogs/{id}/` | Delete email log |
| GET | `/api/stats/` | Dashboard summary stats |

Query params: `?status=lead`, `?stage=proposal`, `?search=john`, `?contact=1`

---

## Local Setup

```bash
# Clone
git clone https://github.com/mustaphaukizuru/crm-mini-app.git
cd crm-mini-app

# Backend
cd backend
python -m venv venv
source venv/bin/activate   # Mac/Linux
venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env        # DEBUG=true for local use
python manage.py migrate
python manage.py seed_demo  # optional demo data
python manage.py createsuperuser
python manage.py runserver

# Frontend (new terminal)
cd frontend
npm install
npm start
```

Backend: http://127.0.0.1:8000
Frontend: http://localhost:3000
Admin: http://127.0.0.1:8000/admin

---

## The live demo

The [live demo](https://mustaphaukizuru.github.io/crm-mini-app/) is the real interface with a small in-browser stand-in for the API ([`demo.js`](frontend/src/demo.js)). It needs no server, uses invented data and resets on reload. To rebuild it:

```bash
cd frontend
REACT_APP_DEMO=true PUBLIC_URL=/crm-mini-app npm run build
```

It is served from the `gh-pages` branch.

---

## Tests

```bash
cd backend
python manage.py test
```

10 tests cover access control, login limits, contacts, filters and the dashboard totals.

---

## Deployment on Render

### Backend (Web Service)
- Root directory: `backend`
- Build: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput`
- Start: `gunicorn core.wsgi`
- Env vars: `SECRET_KEY`, `DATABASE_URL`, `ALLOWED_HOSTS` (your API host), `CORS_ALLOWED_ORIGINS` (your site address, with `https://`)

### Frontend (Static Site)
- Root directory: `frontend`
- Build: `npm install && npm run build`
- Publish: `build`
- Env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`

---

## Project Structure

```
crm-mini-app/
├── backend/
│   ├── core/           # Django project config
│   ├── crm/            # Models, views, serializers
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── pages/      # Dashboard, Contacts, Deals, EmailLogs
│       ├── api.js
│       └── App.js
├── .gitignore
└── README.md
```

---

## Author

Built by **Mustapha Ukizuru**, technology consultant and fractional CTO.
[Website](https://mustaphaukizuru.com) · [LinkedIn](https://linkedin.com/in/mustaphaukizuru) · [Book a 15-minute call](https://mustaphaukizuru.com/book)
