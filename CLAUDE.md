# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Maritime pilot booking service with a FastAPI backend and React frontend. Manages ports and pilot service requests for vessels.

## Commands

### Database
```bash
docker compose up -d          # Start PostgreSQL
docker compose down           # Stop PostgreSQL
```

### Backend (Python)
```bash
pip install -e ".[dev]"       # Install with dev dependencies
uvicorn pilot.api:app --reload  # Run API server (port 8000)
pytest                        # Run all tests
pytest tests/test_api.py::test_name  # Run single test
```

### Frontend (React)
```bash
cd frontend
npm install                   # Install dependencies
npm run dev                   # Dev server (port 5173)
npm run build                 # Production build
npm run lint                  # ESLint
```

## Architecture

### Backend (`src/pilot/`)
- **api.py**: FastAPI app with REST endpoints for ports and requests
- **models.py**: SQLAlchemy models (`Port`, `PilotServiceRequest`) with `RequestStatus` enum
- **schemas.py**: Pydantic schemas for request/response validation
- **database.py**: Database connection and session management
- **config.py**: Environment-based database configuration

### Frontend (`frontend/src/`)
- **api/**: Typed API client with fetch wrapper (`client.ts`) and endpoint functions
- **hooks/**: TanStack Query hooks (`usePorts.ts`, `useRequests.ts`)
- **pages/**: Route components for CRUD operations
- **components/ui/**: shadcn/ui components

### API Proxy
Frontend proxies `/api/*` requests to backend at `localhost:8000` (configured in `vite.config.ts`). The backend has CORS configured for `localhost:5173`.

## Data Model

- **Port**: id, name, country, unlocode (optional)
- **PilotServiceRequest**: UUID id, port reference, vessel info, contact email, status (pending/confirmed/completed/cancelled), timestamps
