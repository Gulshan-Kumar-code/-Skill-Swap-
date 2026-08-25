# Community Skill Swap & Task Exchange Platform

A full-stack local marketplace where students/neighbours can trade skills and small favours without money. Users can create profiles, list offered/needed skills, post tasks, make swap/time-credit offers, message each other, and review completed swaps.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: SQLite using `better-sqlite3`
- Auth: JWT + bcryptjs

## Main Features

- User registration and login
- Profiles with offered skills, needed skills, location, availability, and bio
- Browse users by skill, location, or availability
- Post task requests
- Offer a direct skill swap or time-credit exchange
- Accept, reject, and complete swaps
- Internal messaging
- Reviews and ratings after tasks/swaps
- Dashboard for skills, tasks, swaps, reviews, and messages

## Folder Structure

```text
skill-swap-platform/
  backend/
    src/
      db.js
      server.js
      seed.js
      middleware/
      routes/
  frontend/
    src/
      App.jsx
      api.js
      components/
      context/
      pages/
```

## Beginner Run Guide

### 1. Install Node.js
Install Node.js LTS from the official Node.js website. After installing, check:

```bash
node -v
npm -v
```

### 2. Run Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Backend will run on:

```text
http://localhost:5000
```

### 3. Run Frontend
Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on:

```text
http://localhost:5173
```

## Demo Accounts

After running `npm run seed`, use:

```text
Email: sara@example.com
Password: password123

Email: ali@example.com
Password: password123
```

## API Summary

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/me`

### Tasks
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks/:id/offers`

### Swaps
- `GET /api/swaps`
- `PATCH /api/swaps/:id/status`

### Messages
- `GET /api/messages/conversations`
- `GET /api/messages/:userId`
- `POST /api/messages`

### Reviews
- `GET /api/reviews/user/:userId`
- `POST /api/reviews`

### Dashboard
- `GET /api/dashboard`

## Notes

- This project is built for learning and university presentation.
- For production, add email verification, file uploads, stronger validation, admin moderation, rate limiting, and secure deployment settings.
