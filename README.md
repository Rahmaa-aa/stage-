# REFCAMP — Refugee Camp Management System

A full-stack web application for managing refugee camps, built for the Tunisian state. Built with **React 18 + Vite** (frontend) and **NestJS + MongoDB** (backend).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS v4 |
| State | Zustand + TanStack Query |
| Backend | NestJS, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT (bcrypt password hashing) |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017`
- npm v9+

---

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/Rahmaa-aa/stage-.git
cd stage-
```

### 2. Install Backend dependencies
```bash
cd server
npm install
```

### 3. Install Frontend dependencies
```bash
cd ../client
npm install
```

---

## Configuration

The backend uses a `.env` file. Create `server/.env` (already present in the repo):

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/refcamp
JWT_SECRET=refcamp_jwt_secret_key_2024
```

---

## Running the App

Open **two separate terminals**:

### Terminal 1 — Start the Backend (NestJS)
```bash
cd server
npm run start:dev
```
Backend will be live at → `http://localhost:3001`

### Terminal 2 — Start the Frontend (React + Vite)
```bash
cd client
npm run dev
```
Frontend will be live at → `http://localhost:5173`

---

## Seeding Test Data

To populate the database with demo data, make sure **both servers are running** then run:

```bash
node seed.mjs
```

This creates:
- 7 user accounts (1 representative, 2 workers, 4 volunteers)
- 2 associations with linked volunteers
- 3 services, 3 tents, 3 teams
- 8 refugees, 5 needs, 5 resources

### Test Accounts (password for all: `password123`)

| Role | Name | CIN |
|---|---|---|
| Representative | Sami Mansour | `12345678` |
| Worker | Khaled Trabelsi | `22222222` |
| Worker | Fatma Bouzid | `33333333` |
| Volunteer | Amira Chabbi | `44444444` |
| Volunteer | Youssef Limam | `55555555` |
| Volunteer | Nour Hamdi | `66666666` |
| Volunteer | Malek Karoui | `77777777` |

---

## Project Structure

```
stage-/
├── client/                  # React frontend
│   ├── src/
│   │   ├── api/             # Axios API modules (one per entity)
│   │   ├── components/
│   │   │   ├── layout/      # AppLayout + sidebar navigation
│   │   │   └── ui/          # Shared UI components (Button, Modal, etc.)
│   │   ├── pages/
│   │   │   ├── auth/        # Login + Signup
│   │   │   ├── representative/ # Overview, Associations, Teams, Services, Needs, Resources
│   │   │   ├── worker/      # Tent Dashboard, My Teams
│   │   │   └── volunteer/   # My Team, My Services
│   │   ├── store/           # Zustand auth store (JWT persistence)
│   │   └── types/           # TypeScript entity interfaces
│   └── vite.config.ts
│
├── server/                  # NestJS backend
│   ├── src/
│   │   ├── auth/            # JWT auth — register, login, strategy
│   │   ├── schemas/         # Mongoose schemas (User, Refugee, Tent, Team, Association, Need, Resource, Service)
│   │   ├── users/           # Users module
│   │   ├── refugees/        # Refugees module
│   │   ├── tents/           # Tents module
│   │   ├── teams/           # Teams module
│   │   ├── associations/    # Associations module
│   │   ├── needs/           # Needs module
│   │   ├── logistic/        # Resources + Services module
│   │   └── app.module.ts    # Root module
│   └── .env
│
└── seed.mjs                 # Database seed script
```

---

## User Roles & Features

### Representative
- Dashboard with KPI stats (refugees, tents, volunteers, resources)
- Manage Associations (CRUD) — see all linked volunteers
- Manage Teams (CRUD) — assign worker (team leader) + volunteers + service
- Manage Services (CRUD) — define available humanitarian service types  
- Track Needs (CRUD) — refugee needs with gravity score
- Track Resources (CRUD) — aid inventory with donation flag

### Worker
- Tent Dashboard — view assigned tent + residents with health status updates
- My Teams — see all teams they lead (can be assigned to multiple teams)

### Volunteer
- My Team — view their assigned team and fellow volunteers
- My Services — view the service type their team delivers

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Login |
| GET | `/associations` | Public | List associations (used on signup) |
| GET/POST/PATCH/DELETE | `/tents` | JWT | Tent CRUD |
| GET/POST/PATCH/DELETE | `/refugees` | JWT | Refugee CRUD |
| GET/POST/PATCH/DELETE | `/teams` | JWT | Team CRUD |
| GET/POST/PATCH/DELETE | `/needs` | JWT | Need CRUD |
| GET/POST/PATCH/DELETE | `/resources` | JWT | Resource CRUD |
| GET/POST/PATCH/DELETE | `/services` | JWT | Service CRUD |
| GET | `/users?role=worker` | JWT | Filter users by role |
