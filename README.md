# Multi-Tenant Feature Flag Management System

A SaaS-style feature flag system with three separate frontends and a shared Node.js API. Built for the Byepo technical assessment.

## Tech Stack

| Component | Technology | Port |
|-----------|------------|------|
| API | Node.js, Express, TypeScript | 3003 |
| Super Admin UI | React, TypeScript, Tailwind, Vite | 5150 |
| Org Admin UI | React, TypeScript, Tailwind, Vite | 5151 |
| End User UI | React, TypeScript, Tailwind, Vite | 5152 |
| Database | MongoDB (local) | 27017 |

## Prerequisites

- Node.js 18+
- MongoDB running locally at `mongodb://localhost:27017`

## Setup

1. **Install dependencies**

```bash
npm run install:all
npm install
```

2. **Configure backend**

Copy `backend/.env.example` to `backend/.env` (already provided with defaults):

```env
PORT=3003
MONGODB_URI=mongodb://localhost:27017/feature_flags
JWT_SECRET=change-me-in-dev
SUPER_ADMIN_EMAIL=admin@host.com
SUPER_ADMIN_PASSWORD=admin123
CORS_ORIGINS=http://localhost:5150,http://localhost:5151,http://localhost:5152
```

3. **Start all services**

```bash
npm run dev
```

Or start individually:

```bash
npm run dev:backend      # http://localhost:3003
npm run dev:super-admin  # http://localhost:5150
npm run dev:admin        # http://localhost:5151
npm run dev:user         # http://localhost:5152
```

## Demo Flow

1. **Super Admin** (`http://localhost:5150`)
   - Login: `admin@host.com` / `admin123`
   - Create an organization (e.g. "Acme")
   - Copy the Organization ID from the table

2. **Org Admin** (`http://localhost:5151`)
   - Sign up with email, password, and the Organization ID
   - Create feature flags (e.g. `beta_ui`, enabled)

3. **End User** (`http://localhost:5152`)
   - Sign up with the same Organization ID
   - Enter a feature key and check if it is enabled

## API Endpoints

### Auth (`/api/auth`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/super-admin/login` | Super Admin login (static credentials) |
| POST | `/signup` | Org Admin or End User signup |
| POST | `/login` | Org Admin or End User login |

### Organizations (`/api/organizations`) — Super Admin only

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List organizations |
| POST | `/` | Create organization |

### Feature Flags (`/api/flags`)

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/` | ORG_ADMIN | List flags for org |
| POST | `/` | ORG_ADMIN | Create flag |
| PATCH | `/:id` | ORG_ADMIN | Update flag |
| DELETE | `/:id` | ORG_ADMIN | Delete flag |
| POST | `/check` | END_USER | Check if feature is enabled |

## Design Decisions

- **Super Admin in env, not DB** — Per assignment spec; credentials are config-based.
- **Org binding at signup** — Users provide `organizationId` from Super Admin; no invite tokens.
- **JWT in localStorage** — Simple for assignment scope; no refresh tokens.
- **Org scoping from JWT** — Flag operations always use `organizationId` from the token, never from the request body.
- **Compound unique index** — `{ organizationId, featureKey }` prevents duplicate keys per org.
- **Roles collection** — `ORG_ADMIN`, `END_USER`, and `SUPER_ADMIN` are stored in MongoDB; users reference `roleId`. Super Admin login remains config-based (no user row).

## Trade-offs (intentional)

- No rate limiting, email verification, or audit logs
- No refresh tokens or httpOnly cookies
- No automated test suite
- Basic UI — functional, not polished

## Project Structure

```
feature-flags/
├── backend/           # Express API
├── super-admin-app/   # Super Admin frontend
├── admin-app/         # Org Admin frontend
├── user-app/          # End User frontend
└── README.md
```
