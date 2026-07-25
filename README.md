# QA Tracker — Bug Tracker & Test Case Management Tool

A full-stack MERN application for QA teams to manage test cases and track bugs, with a live dashboard for pass rates and bug severity breakdowns.

## Features

- **Authentication** — JWT-based register/login, roles (QA / Developer / Admin)
- **Test Case Management** — create, edit, delete, filter by status/priority/search; quick inline status updates (Not Run / Pass / Fail / Blocked)
- **Bug Tracking** — create, edit, delete, filter by status/severity/search; severity, priority, steps to reproduce, environment, screenshot URL
- **Dashboard** — total test cases, pass rate, open bugs, status/severity breakdowns, recently reported bugs

## Tech Stack

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, Axios
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- **Deployment**: Docker + Docker Compose

## Quick Start (Docker — recommended)

```bash
docker compose up --build
```

This spins up three containers:
- `mongo` — MongoDB on port 27017
- `backend` — Express API on port 5000
- `frontend` — built React app served on port 4173

Once running, open **http://localhost:4173**, register an account, and start adding test cases and bugs.

To stop:
```bash
docker compose down
```

To also wipe stored data:
```bash
docker compose down -v
```

## Manual Setup (without Docker)

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Atlas)

### Backend
```bash
cd backend
cp .env.example .env
# edit .env with your MONGO_URI and a real JWT_SECRET
npm install
npm run dev
```
Backend runs on `http://localhost:5000`.

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## API Overview

| Method | Endpoint              | Description                        | Auth |
|--------|------------------------|-------------------------------------|------|
| POST   | /api/auth/register     | Create account                      | No   |
| POST   | /api/auth/login        | Log in, get JWT                     | No   |
| GET    | /api/testcases         | List test cases (supports filters)  | Yes  |
| POST   | /api/testcases         | Create test case                    | Yes  |
| PUT    | /api/testcases/:id     | Update test case                    | Yes  |
| DELETE | /api/testcases/:id     | Delete test case                    | Yes  |
| GET    | /api/bugs               | List bugs (supports filters)        | Yes  |
| POST   | /api/bugs               | Create bug                          | Yes  |
| PUT    | /api/bugs/:id           | Update bug                          | Yes  |
| DELETE | /api/bugs/:id           | Delete bug                          | Yes  |
| GET    | /api/dashboard          | Aggregated stats for dashboard      | Yes  |

Test case/bug filters use query params, e.g. `GET /api/bugs?status=Open&severity=Critical&search=login`.

## Project Structure

```
qa-tracker/
├── backend/
│   ├── src/
│   │   ├── models/        # User, TestCase, Bug (Mongoose schemas)
│   │   ├── routes/        # auth, testcases, bugs, dashboard
│   │   ├── middleware/    # JWT auth guard
│   │   └── config/        # DB connection
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/          # Login, Register, Dashboard, TestCases, Bugs
│   │   ├── components/     # Navbar, ProtectedRoute
│   │   ├── context/        # AuthContext
│   │   └── api.js          # Axios client with JWT interceptor
│   └── Dockerfile
└── docker-compose.yml
```

## Notes

- Change `JWT_SECRET` before any real deployment — the default in `.env.example` is not secure.
- Screenshot attachments are stored as a URL field (paste an image link) rather than file upload, to keep the stack simple. File upload (e.g. via multer + local disk or S3) can be added later.
- Built as a portfolio project demonstrating QA workflow tooling: test case authoring, execution tracking, and bug lifecycle management end-to-end.
