# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Maritime pilot booking service with a FastAPI backend and React frontend. Manages ports and pilot service requests for vessels. Uses Keycloak for identity and access management.

## Commands

### Docker Services (PostgreSQL + Keycloak)
```bash
docker compose up -d          # Start all services
docker compose down           # Stop all services
docker compose logs -f keycloak  # View Keycloak logs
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
- **api.py**: FastAPI app with REST endpoints for ports and requests (all endpoints require authentication)
- **auth.py**: JWT validation with JWKS caching, `get_current_user` dependency
- **auth_config.py**: Keycloak configuration from environment variables
- **models.py**: SQLAlchemy models (`Port`, `PilotServiceRequest`) with `RequestStatus` enum
- **schemas.py**: Pydantic schemas for request/response validation
- **database.py**: Database connection and session management
- **config.py**: Environment-based database configuration

### Frontend (`frontend/src/`)
- **auth/**: Keycloak integration (`keycloak.ts`, `AuthContext.tsx`, `ProtectedRoute.tsx`)
- **api/**: Typed API client with fetch wrapper and auth headers (`client.ts`)
- **hooks/**: TanStack Query hooks (`usePorts.ts`, `useRequests.ts`)
- **pages/**: Route components for CRUD operations
- **components/**: UI components including `UserMenu.tsx` for auth actions
- **components/ui/**: shadcn/ui components

### Authentication Flow
1. Frontend initializes Keycloak with `check-sso` and PKCE
2. Unauthenticated users see login prompt, redirected to Keycloak
3. After login, JWT token is included in all API requests
4. Backend validates JWT using Keycloak's JWKS endpoint
5. User menu provides access to Keycloak account settings and logout

### API Proxy
Frontend proxies `/api/*` requests to backend at `localhost:8000` (configured in `vite.config.ts`). The backend has CORS configured for `localhost:5173`.

## Data Model

- **Port**: id, name, country, unlocode (optional)
- **PilotServiceRequest**: UUID id, port reference, vessel info, contact email, status (pending/confirmed/completed/cancelled), timestamps

## Keycloak Configuration

- **Realm**: `pilot` (auto-imported from `keycloak/pilot-realm.json`)
- **Clients**: `pilot-frontend` (public, PKCE), `pilot-backend` (bearer-only)
- **Demo user**: `demo` / `demo`
- **Admin console**: http://localhost:8080 (admin/admin)
