# CyberPulse AI

An AI-powered Security Operations Center (SOC) platform that simulates real-world threat detection, incident analysis, and automated response workflows — built as a full-stack cybersecurity project.

![Status](https://img.shields.io/badge/status-active-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)
## 🔗 Live Demo

- **Live App:** [https://cyberpulse-ai-u33a.vercel.app](https://cyberpulse-ai-u33a.vercel.app)
- **API Docs:** [https://cyberpulse-ai.onrender.com/docs](https://cyberpulse-ai.onrender.com/docs)

> Note: the backend runs on a free-tier instance and may take 30–60 seconds to wake up on first load after inactivity.
## Overview

CyberPulse AI replicates core SIEM (Security Information and Event Management) functionality — the kind of platform used in real Security Operations Centers to monitor, detect, and respond to cyber threats. It combines a real-time log ingestion pipeline, rule-based threat detection mapped to the MITRE ATT&CK framework, and genuine LLM-powered incident analysis into a single enterprise-styled dashboard.

## Key Features

- **JWT Authentication** — secure signup/login with bcrypt password hashing and protected API routes
- **Security Event Simulation** — realistic log generation across auth, network, firewall, and endpoint sources
- **Threat Detection Engine** — flags high/critical severity events and detects brute-force attack patterns
- **MITRE ATT&CK Mapping** — every alert is classified with real MITRE technique IDs, names, and tactics
- **AI-Powered Incident Analysis** — integrates Groq's Llama 3.3 API to generate incident summaries, risk explanations, and remediation steps in real time
- **Live Geolocation Threat Map** — plots threat origins on an interactive world map using real IP geolocation data, with auto-refresh and country flag tooltips
- **Interactive Analytics Dashboard** — severity distribution and attack activity charts built with Recharts
- **Enterprise Dark UI** — custom cybersecurity-themed design system built with Tailwind CSS v4

## Tech Stack

**Frontend**
- React 19 + Vite
- Tailwind CSS v4
- Recharts (data visualization)
- react-simple-maps (geographic visualization)
- Axios, React Router

**Backend**
- FastAPI (Python)
- MongoDB Atlas (PyMongo)
- JWT authentication (python-jose, passlib, bcrypt)
- Groq API (Llama 3.3) for AI incident analysis
- ip-api.com for IP geolocation

## Architecture
Frontend (React/Vite)  →  FastAPI Backend  →  MongoDB Atlas
│
├──→ Groq API (AI analysis)
└──→ ip-api.com (geolocation)
## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB Atlas account (free tier)
- Groq API key (free — [console.groq.com](https://console.groq.com))

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

Create a `.env` file in `backend/`:
MONGO_URI=your_mongodb_connection_string
DB_NAME=cyberpulse
JWT_SECRET=your_random_secret_string
GROQ_API_KEY=your_groq_api_key
Run the server:

```bash
uvicorn app:app --reload
```

API docs available at `http://127.0.0.1:8000/docs`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:5173`

## Screenshots

### Landing Page
![Landing Page](./screenshots/landing-page.png)

### Login
![Login](./screenshots/login.png)

### SOC Dashboard
![Dashboard](./screenshots/dashboard.png)

### Threat Detection — Event Log
![Threat Detection](./screenshots/threat-detection.png)

### AI Analysis Center
![AI Analysis Center](./screenshots/ai-analysis-center.png)

### Incident Tickets
![Incident Tickets](./screenshots/incident-tickets.png)

### Blocked IPs
![Blocked IPs](./screenshots/blocked-ips.png)

### Threat Map
![Threat Map](./screenshots/threat-map.png)

### Reports & Analytics
![Reports & Analytics](./screenshots/reports-analytics.png)

### SOC Assistant
![SOC Assistant](./screenshots/soc-assistant.png)

### Settings
![Settings](./screenshots/settings.png)

### Contact & Support
![Contact & Support](./screenshots/contact-support.png)

## Project Structure
cyberpulse-ai/
├── backend/
│   ├── app.py                 # FastAPI entry point
│   ├── auth/                  # JWT auth utilities & dependencies
│   ├── config/                # Database connection
│   ├── models/                # Pydantic schemas
│   ├── routes/                # API route handlers
│   └── utils/                 # Log generation, detection engine, AI analyzer, geo lookup
├── frontend/
│   ├── src/
│   │   ├── pages/              # Login, Register, Dashboard, ThreatMapPage
│   │   ├── components/         # ThreatCharts, ThreatMap, ProtectedRoute
│   │   └── api/                # Axios instance with auth interceptor
└── README.md
## Security Design Notes

- Passwords are hashed with bcrypt before storage — never stored in plaintext
- All sensitive routes require a valid JWT bearer token
- Dashboard routes are protected client-side (redirect before render) and server-side (401 on invalid/missing token)
- Environment variables (`.env`) are excluded from version control via `.gitignore`

## Roadmap / Future Enhancements

- [ ] Real-time WebSocket log streaming
- [ ] Multi-agent AI workflow (separate detection, correlation, and reporting agents)
- [ ] Historical trend analysis and reporting exports
- [ ] Role-based access control (analyst vs admin views)

## Author

Built by Iram as a full-stack cybersecurity project for internship and portfolio project.

## License

MIT