
# SME Financial Health Pulse

An enterprise-grade financial assessment platform for Small and Medium Enterprises. This system integrates real-time data ingestion, deterministic Pandas-based calculations, and Google Gemini AI for deep narrative analysis.

## Core Features
- **Automated Bookkeeping**: Ingest CSV/XLSX ledgers for instant ratio analysis.
- **AI Narrative Layer**: Uses Gemini 3 Pro to generate "Investor-Ready" reports.
- **Creditworthiness Scoring**: Proprietary scoring model based on cash flow solvency and debt-to-equity.
- **PostgreSQL Persistence**: Secure storage of historical financial snapshots.
- **Multi-industry Benchmarking**: Compare performance against regional industry averages.

## Project Structure
```
sme-financial-ai/
├── backend/            # FastAPI + Python + SQLAlchemy
│   ├── app/
│   │   ├── ai/         # LLM & Prompt Engineering
│   │   ├── db/         # Postgres Configuration
│   │   ├── models/     # SQLAlchemy Schemas
│   │   ├── services/   # Pandas & Ingestion Logic
│   │   └── main.py     # API Endpoints
├── frontend/           # React + Tailwind + Recharts
└── README.md
```

## Setup Instructions

### Backend
1. `cd backend`
2. `pip install -r requirements.txt`
3. Create a `.env` file based on `.env.example`
4. Run server: `uvicorn app.main:app --reload`

### Frontend
1. The frontend is served as a React application.
2. Ensure your browser environment has `process.env.API_KEY` configured.

## Security
- Data is encrypted at rest in PostgreSQL.
- Financial processing happens in-memory; no raw sensitive data is persisted longer than necessary for the current session.
