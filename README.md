# Nestora — Intelligent Room & Roommate Discovery Platform

> **Find your space. Find your people.**

Nestora is a full-stack MERN web application that simplifies room and roommate discovery for students and working professionals. It replaces unstructured broker networks and social media searches with a structured, scored, and secure discovery experience.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Core Features](#core-features)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Database Models](#database-models)
8. [API Overview](#api-overview)
9. [Matching Algorithm](#matching-algorithm)
10. [Security Implementation](#security-implementation)
11. [Installation](#installation)
12. [Environment Setup](#environment-setup)
13. [Running the Application](#running-the-application)
14. [Running Tests](#running-tests)
15. [Development Roadmap](#development-roadmap)
16. [Known Limitations](#known-limitations)

---

## Project Overview

Nestora provides two primary discovery experiences:

- **Find a Room** — browse, filter, and receive personalized room recommendations based on your budget, location, and lifestyle preferences.
- **Find a Roommate** — discover compatible co-tenants through an explainable compatibility scoring system.

Additional features include emergency 72-hour listings, room request management, an admin moderation dashboard, and a notification system.

---

## Problem Statement

Finding suitable accommodation or compatible roommates is difficult for students and working professionals because:

- Budget and location filtering is unavailable on most social platforms.
- Listings lack structured information about occupants and conditions.
- There is no reliable way to assess roommate compatibility.
- Fake listings and suspicious users are difficult to identify.
- Communication between owners and potential tenants is unstructured.

---

## Core Features

| Feature | Description |
|---|---|
| Room Discovery | Filter listings by city, budget, amenities, type, and availability |
| Roommate Discovery | Match users by lifestyle, budget, location, food, and schedule |
| Room Matching Score | Weighted, explainable compatibility score per listing |
| Roommate Matching Score | Weighted, explainable compatibility score per profile |
| Emergency Listings | Auto-expiring listings with 72-hour countdown |
| Room Requests | Send, accept, reject, and cancel accommodation requests |
| Notifications | In-app notifications for requests and listing events |
| Reports & Moderation | Report suspicious listings; admin review and removal |
| Secure Auth | bcrypt + JWT, HTTP-only cookies, RBAC |
| Admin Dashboard | User and listing management, report resolution |

---

## Technology Stack

### Frontend
- React 18, TypeScript, Vite
- Tailwind CSS, shadcn/ui
- React Router DOM, Axios
- React Hook Form, Zod
- Framer Motion, Recharts, Lucide React

### Backend
- Node.js 20, Express.js 4 (CommonJS)
- MongoDB, Mongoose
- JWT, bcrypt
- Helmet, CORS, express-rate-limit
- express-validator, Multer

### Testing
- Jest, Supertest, mongodb-memory-server (backend)
- Vitest, React Testing Library (frontend)

---

## System Architecture

```
USER BROWSER
    │
    ▼
React + TypeScript (Vite, port 5173)
    │  Axios HTTP
    ▼
Express.js API (port 5000)
    │
    ├── Helmet / CORS / Rate Limiter
    ├── Authentication Middleware (JWT)
    ├── Authorization Middleware (RBAC)
    ├── Validation Middleware (express-validator)
    ├── Error Handling Middleware
    │
    ▼
Controllers → Services → Mongoose Models
    │
    ▼
MongoDB Atlas
```

The frontend never communicates directly with MongoDB. All data operations go through the Express API layer.

---

## Project Structure

```
Nestora/
├── client/                  # React TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route-level page components
│   │   ├── context/         # React Context (auth, notifications)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # Axios API service functions
│   │   ├── routes/          # Route definitions and guards
│   │   ├── types/           # TypeScript type definitions
│   │   ├── schemas/         # Zod validation schemas
│   │   └── utils/           # Utility functions
│   └── ...config files
│
├── server/                  # Express API backend
│   ├── config/              # DB and env configuration
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express route definitions
│   ├── controllers/         # Request/response handlers
│   ├── services/            # Business logic
│   ├── middleware/          # Auth, validation, errors
│   ├── validators/          # express-validator rule sets
│   ├── utils/               # Helpers and utilities
│   ├── tests/               # Jest + Supertest test suites
│   ├── app.js               # Express app configuration
│   └── server.js            # HTTP server entry point
│
├── .gitignore
├── .env.example
├── package.json             # Root scripts (concurrently)
├── README.md
└── SECURITY.md
```

---

## Database Models

| Model | Purpose |
|---|---|
| User | Account, profile, preferences |
| Listing | Room/flat/PG listings |
| RoomRequest | Accommodation requests |
| Report | Suspicious listing reports |
| Notification | In-app notifications |
| Conversation* | Messaging thread (*optional) |
| Message* | Individual messages (*optional) |

---

## API Overview

| Group | Base Path |
|---|---|
| Health | `GET /api/health` |
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Listings | `/api/listings` |
| Matching | `/api/matches` |
| Requests | `/api/requests` |
| Reports | `/api/reports` |
| Admin | `/api/admin` |
| Notifications | `/api/notifications` |

Full API documentation is added as modules are completed.

---

## Matching Algorithm

### Room Matching (100 points)

| Factor | Weight |
|---|---:|
| Budget compatibility | 30% |
| Location compatibility | 25% |
| Property type | 15% |
| Amenities overlap | 15% |
| Availability | 15% |

### Roommate Matching (100 points)

| Factor | Weight |
|---|---:|
| Budget compatibility | 25% |
| Location compatibility | 20% |
| Food preferences | 15% |
| Lifestyle compatibility | 25% |
| Schedule compatibility | 15% |

Both algorithms return a numeric score, a factor-by-factor breakdown, and human-readable explanation strings. Scores are deterministic and based on actual profile and listing data.

---

## Security Implementation

See [SECURITY.md](./SECURITY.md) for the full security specification.

Summary:
- Passwords hashed with bcrypt (cost factor 12).
- JWTs stored in HTTP-only, Secure, SameSite=Strict cookies.
- Role-based access control enforced on the backend.
- Ownership verified on every resource mutation.
- Input validated with express-validator on every endpoint.
- File uploads restricted to JPEG/PNG/WebP, max 5 MB.
- NoSQL injection prevented via Mongoose strict schemas and ObjectId validation.
- CORS restricted to the configured frontend origin.

---

## Installation

```bash
# Clone the repository
git clone https://github.com/Sakshi0313/Nestora.git
cd Nestora

# Install all dependencies (root + client + server)
npm run install:all
```

---

## Environment Setup

```bash
# Copy the example file
cp .env.example server/.env

# Edit server/.env and fill in:
# - MONGODB_URI  (MongoDB Atlas connection string)
# - JWT_SECRET   (long random string)
# - CLIENT_URL   (http://localhost:5173 for development)
```

---

## Running the Application

```bash
# Start both frontend and backend concurrently
npm run dev

# Start only the backend
npm run server

# Start only the frontend
npm run client
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

---

## Running Tests

```bash
# Run all tests (backend + frontend)
npm run test

# Backend tests only
npm run test --prefix server

# Frontend tests only
npm run test --prefix client
```

---

## Development Roadmap

| Module | Description | Status |
|---|---|---|
| 0 | Project initialization and architecture | ✅ Complete |
| 1 | Backend foundation and database connection | 🔜 Next |
| 2 | Authentication and authorization | ⏳ Pending |
| 3 | User profile and onboarding | ⏳ Pending |
| 4 | Room listing management | ⏳ Pending |
| 5 | Search, filters, and discovery | ⏳ Pending |
| 6 | Emergency listings | ⏳ Pending |
| 7 | Roommate matching engine | ⏳ Pending |
| 8 | Room matching engine | ⏳ Pending |
| 9 | Room request management | ⏳ Pending |
| 10 | Reports and admin moderation | ⏳ Pending |
| 11 | Notifications | ⏳ Pending |
| 12 | Full frontend integration | ⏳ Pending |
| 13 | Security hardening and testing | ⏳ Pending |
| 14 | Final QA and documentation | ⏳ Pending |

---

## Known Limitations

- Real-time messaging (Socket.IO) is deferred to Module 15.
- Cloudinary image hosting is optional and not required for core functionality.
- Google Maps integration is optional.
- AI-powered listing assistance (Gemini) is optional.

---

*Nestora is developed as part of a technical software development assessment.*
