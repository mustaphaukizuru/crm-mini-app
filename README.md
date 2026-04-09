# CRM Mini App

A full-stack Customer Relationship Management app built with **Django REST Framework** and **React**.
Built to demonstrate CRM and digital strategy skills from my experience at **Blueflame Ltd.** (Kigali, Rwanda), where I led a sales team to achieve **25% revenue growth** through digital campaigns.

🔗 **Live Demo**: [Add your Render URL here after deploying]

---

## Features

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
| Backend   | Python 3.11, Django 4.2, Django REST Framework |
| Frontend  | React 18, Recharts, React Router, Axios |
| Database  | SQLite (local) / PostgreSQL (production) |
| Deployment| Render.com (free tier) |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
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
python manage.py makemigrations crm
python manage.py migrate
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

## Deployment on Render

### Backend (Web Service)
- Root directory: `backend`
- Build: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput`
- Start: `gunicorn core.wsgi`
- Env vars: `SECRET_KEY`, `DEBUG=false`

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

**Ukizuru Mustapha** — IT Manager & Full-Stack Developer | Google Certified Educator L2

- Website: [mustaphaukizuru.com](https://mustaphaukizuru.com)
- LinkedIn: [linkedin.com/in/mustaphaukizuru](https://linkedin.com/in/mustaphaukizuru)
- GitHub: [github.com/mustaphaukizuru](https://github.com/mustaphaukizuru)
