# Store Rating Platform

A full-stack web application that allows users to submit ratings (1-5) for stores registered on the platform.

## Tech Stack

- **Backend:** Express.js + MySQL
- **Frontend:** React + Vite + TailwindCSS

## Prerequisites

- Node.js (v16+)
- MySQL Server running locally

## Setup

### 1. Configure Database

Edit `backend/.env` with your MySQL credentials:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=store_rating_db
```

The database and tables are auto-created on first server start. A default admin user is seeded:

- **Email:** admin@ratingapp.com
- **Password:** Admin@1234

### 2. Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### 3. Run the Application

```bash
# Start backend (port 5000)
cd backend && npm run dev

# Start frontend (port 3000)
cd frontend && npm run dev
```

The frontend proxies `/api` requests to the backend automatically via Vite config.

### 4. Access

Open http://localhost:3000

## User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Dashboard stats, manage users & stores, add users/stores, filter & sort |
| **Normal User** | Sign up, view stores, search, submit/modify ratings (1-5) |
| **Store Owner** | View own store ratings, see raters & average rating |

## Form Validations

- **Name:** 20-60 characters
- **Address:** Max 400 characters
- **Password:** 8-16 chars, at least 1 uppercase + 1 special character
- **Email:** Standard email format

## API Endpoints

| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | /api/auth/signup | No | - |
| POST | /api/auth/login | No | - |
| PUT | /api/auth/password | Yes | Any |
| GET | /api/admin/dashboard | Yes | Admin |
| POST | /api/admin/users | Yes | Admin |
| GET | /api/admin/users | Yes | Admin |
| GET | /api/admin/users/:id | Yes | Admin |
| GET | /api/admin/stores | Yes | Admin |
| POST | /api/admin/stores | Yes | Admin |
| GET | /api/stores | Yes | User |
| POST | /api/stores/:storeId/rate | Yes | User |
| PUT | /api/stores/:storeId/rate | Yes | User |
| GET | /api/store-owner/dashboard | Yes | Store Owner |
